-- Anonymous reviews of a person, sent through a link they share. The writing is scrambled before it is stored.

create table public.look_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  token_hash text not null unique,
  token_enc text not null,
  created_at timestamptz not null default now()
);

create table public.looks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  body_enc text not null check (char_length(body_enc) <= 8000),
  created_at timestamptz not null default now()
);
create index looks_by_user on public.looks (user_id, created_at desc);

alter table public.look_links enable row level security;
alter table public.looks enable row level security;

revoke all on public.look_links, public.looks from anon, authenticated;
grant select on public.look_links, public.looks to authenticated;
grant all on public.look_links, public.looks to service_role;

create policy "see own look link" on public.look_links for select to authenticated
  using (user_id = (select auth.uid()));
create policy "see own looks" on public.looks for select to authenticated
  using (user_id = (select auth.uid()));
