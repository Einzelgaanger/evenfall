-- supabase/migrations/0001_init.sql
-- One table holds everything a person writes, scrambled by the server first. The rest is bookkeeping.

/* ---------- tables ---------- */

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_name text check (char_length(first_name) <= 60),
  -- An unknown zone name is refused here, so it can't break the daily job for everyone.
  time_zone text not null default 'UTC' check (timezone(time_zone, timestamptz '2000-01-01 00:00+00') is not null),
  agreed_at timestamptz,               -- when they said they're 18 or older and agreed to how it's kept
  ai_on boolean not null default false,        -- their choice
  ai_allowed boolean not null default false,   -- yours: set by the server when the invite code checks out
  week_email boolean not null default false,   -- a weekly email, for people who only use the website
  week_ends int not null default 0 check (week_ends between 0 and 6),
  last_week_email date,
  last_seq bigint not null default 0,  -- goes up by one for every record saved, so a device can ask "what's new since 812?"
  created_at timestamptz not null default now()
);

-- One row per record: a day, a week, a goal, a person. slot is a scrambled name, so the table doesn't show which is which.
create table public.records (
  user_id uuid not null references auth.users (id) on delete cascade,
  slot text not null check (char_length(slot) = 27),
  value_enc text not null check (char_length(value_enc) <= 300000),
  removed boolean not null default false,
  rev int not null default 1,
  seq bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, slot)
);
create unique index records_since on public.records (user_id, seq);

-- The outside view, once a year. The link itself is never stored in the clear.
create table public.witnesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  year int not null check (year between 2000 and 2100),
  place int not null check (place between 1 and 3),
  name_enc text not null,
  token_hash text not null unique,
  token_enc text not null,             -- so the person can copy the link again
  expires_at timestamptz not null,
  reply_enc text,
  replied_at timestamptz,
  opened_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index one_live_link_per_place on public.witnesses (user_id, year, place) where revoked_at is null;

-- Counts and costs only. No questions, no answers, no replies.
create table public.ai_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  scope text not null,                 -- the scrambled name of the week, month, quarter or year it was for
  kind text not null check (kind in ('week_note', 'month_themes', 'quarter_reader', 'follow_up', 'questions', 'reader', 'argue')),
  status text not null default 'started' check (status in ('started', 'ok', 'failed')),
  model text,
  input_tokens int,
  output_tokens int,
  cost_micros bigint not null default 0,   -- millionths of a US dollar
  created_at timestamptz not null default now()
);
create index ai_calls_by_scope on public.ai_calls (user_id, scope, kind);
create index ai_calls_by_time on public.ai_calls (created_at);

create table public.rate_hits (
  bucket text not null,                -- a hash of the visitor's address and the page, never the address itself
  at timestamptz not null default now()
);
create index rate_hits_by_bucket on public.rate_hits (bucket, at);

/* ---------- who can touch what ---------- */

alter table public.profiles enable row level security;
alter table public.records enable row level security;
alter table public.witnesses enable row level security;
alter table public.ai_calls enable row level security;
alter table public.rate_hits enable row level security;

-- Start from nothing, then grant exactly what a signed-in person needs.
revoke all on all tables in schema public from anon, authenticated;

grant select on public.profiles to authenticated;
grant insert (user_id, first_name, time_zone, agreed_at, ai_on, week_email, week_ends) on public.profiles to authenticated;
grant update (first_name, time_zone, agreed_at, ai_on, week_email, week_ends) on public.profiles to authenticated;
grant select on public.records, public.witnesses, public.ai_calls to authenticated; -- records are written by save_records only

create policy "own profile" on public.profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "see own records" on public.records for select to authenticated using (user_id = (select auth.uid()));
create policy "see own witnesses" on public.witnesses for select to authenticated using (user_id = (select auth.uid()));
create policy "see own ai use" on public.ai_calls for select to authenticated using (user_id = (select auth.uid()));
-- rate_hits has no policy: only the server's secret key reaches it.

/* ---------- saving ---------- */

-- Saves a batch in one trip. Each entry carries the rev it was based on (0 for "I think this is new").
-- If another device got there first, nothing is overwritten: the stored version comes back as a conflict.
-- It runs with the owner's rights so that seq can't be tampered with, and only ever touches rows of the person calling it.
create function public.save_records(p_records jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  x jsonb;
  n bigint;
  new_rev int;
  old record;
  out_rows jsonb := '[]';
begin
  -- Locking the profile makes one person's saves take turns, so nobody can read seq 9 before 8 is there.
  select p.last_seq into n from public.profiles p where p.user_id = me and p.agreed_at is not null for update;
  if n is null then
    raise exception 'not_agreed' using errcode = '42501';
  end if;
  for x in select value from jsonb_array_elements(p_records) loop
    new_rev := null;
    insert into public.records as r (user_id, slot, value_enc, removed, seq)
    values (me, x ->> 'slot', x ->> 'value', coalesce((x ->> 'removed')::boolean, false), n + 1)
    on conflict (user_id, slot) do update
      set value_enc = excluded.value_enc, removed = excluded.removed, seq = excluded.seq, rev = r.rev + 1, updated_at = now()
      where r.rev = (x ->> 'rev')::int
    returning r.rev into new_rev;
    if new_rev is not null then
      n := n + 1;
      out_rows := out_rows || jsonb_build_object('slot', x ->> 'slot', 'rev', new_rev);
    else
      select r.value_enc, r.rev into old from public.records r where r.user_id = me and r.slot = x ->> 'slot';
      out_rows := out_rows || jsonb_build_object('slot', x ->> 'slot', 'rev', old.rev, 'conflict', old.value_enc);
    end if;
  end loop;
  update public.profiles p set last_seq = n where p.user_id = me;
  return out_rows;
end
$$;

/* ---------- things only the server may do ---------- */

-- Checks the limits and books the call in one step, so two quick presses can't slip past them.
create function public.reserve_ai_call(p_user uuid, p_scope text, p_kind text, p_limit int, p_month_cap_micros bigint)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  used int;
  spent bigint;
  call_id uuid;
begin
  perform pg_advisory_xact_lock(727001);
  if not exists (select 1 from public.profiles p where p.user_id = p_user and p.ai_on and p.ai_allowed) then
    raise exception 'ai_off' using errcode = 'P0001';
  end if;
  select count(*) into used from public.ai_calls c
    where c.user_id = p_user and c.scope = p_scope and c.kind = p_kind
      and (c.status = 'ok' or (c.status = 'started' and c.created_at > now() - interval '10 minutes'));
  if used >= p_limit then
    raise exception 'limit_reached' using errcode = 'P0001';
  end if;
  select coalesce(sum(c.cost_micros), 0) into spent from public.ai_calls c
    where c.created_at >= date_trunc('month', now());
  if spent >= p_month_cap_micros then
    raise exception 'month_cap_reached' using errcode = 'P0001';
  end if;
  insert into public.ai_calls (user_id, scope, kind) values (p_user, p_scope, p_kind) returning id into call_id;
  return call_id;
end
$$;

-- True when this visitor may go ahead, false when they've tried too often.
create function public.allow_hit(p_bucket text, p_max int, p_minutes int)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  n int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_bucket, 0));
  select count(*) into n from public.rate_hits h
    where h.bucket = p_bucket and h.at > now() - make_interval(mins => p_minutes);
  if n >= p_max then
    return false;
  end if;
  insert into public.rate_hits (bucket) values (p_bucket);
  return true;
end
$$;

-- People whose week ends today, by their own calendar, and who asked for the weekly email.
-- Books each one as sent before it's returned, so a job that runs twice can't email anyone twice.
create function public.take_week_emails(p_limit int default 80)
returns table (user_id uuid, first_name text)
language sql
security invoker
set search_path = ''
as $$
  update public.profiles p
  set last_week_email = (now() at time zone p.time_zone)::date
  where p.user_id in (
    select q.user_id from public.profiles q
    where q.week_email
      and extract(dow from now() at time zone q.time_zone)::int = q.week_ends
      and q.last_week_email is distinct from (now() at time zone q.time_zone)::date
    order by q.created_at
    limit p_limit
    for update skip locked
  )
  returning p.user_id, p.first_name
$$;

-- Run once a day. Clears what nobody needs any more.
create function public.tidy()
returns void
language sql
security invoker
set search_path = ''
as $$
  delete from public.witnesses where revoked_at < now() - interval '30 days';
  delete from public.rate_hits where at < now() - interval '2 days';
$$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.save_records(jsonb) to authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;
