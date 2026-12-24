import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, database } from "./db";

let db: Awaited<ReturnType<typeof database>>["db"], as: Awaited<ReturnType<typeof database>>["as"];
const slot = (n: number) => String(n).padStart(27, "s");
const fails = (p: Promise<unknown>, m: RegExp) => expect(p).rejects.toThrow(m);
const save = (who: string, rows: object[]) => as(who, "select public.save_records($1::jsonb) r", [JSON.stringify(rows)]).then((x) => x.rows[0].r);
beforeAll(async () => { ({ db, as } = await database()); });

describe("getting in", () => {
  it("saves nothing until someone has agreed", async () => {
    await as(A, "insert into public.profiles (user_id, first_name, time_zone) values ($1, 'Asha', 'Africa/Nairobi')", [A]);
    await fails(save(A, [{ slot: slot(1), value: "v1.a", rev: 0 }]), /not_agreed/);
    await fails(as(A, "update public.profiles set ai_allowed = true where user_id = $1", [A]), /permission denied/);
    await fails(as(A, "update public.profiles set last_seq = 0 where user_id = $1", [A]), /permission denied/);
    await fails(as(B, "insert into public.profiles (user_id, ai_allowed) values ($1, true)", [B]), /permission denied/);
    await fails(as(A, "insert into public.profiles (user_id) values ($1)", [B]), /row-level security/);
    await fails(as(A, "update public.profiles set time_zone = 'Nowhere/Land' where user_id = $1", [A]), /time zone/);
    await as(A, "update public.profiles set agreed_at = now() where user_id = $1", [A]);
    await as(B, "insert into public.profiles (user_id, first_name, time_zone, agreed_at) values ($1, 'Ben', 'America/New_York', now())", [B]);
  });
});

describe("saving", () => {
  it("counts versions and never overwrites a newer one", async () => {
    expect(await save(A, [{ slot: slot(1), value: "v1.aaa", rev: 0 }])).toEqual([{ slot: slot(1), rev: 1 }]);
    expect((await save(A, [{ slot: slot(1), value: "v1.bbb", rev: 1 }]))[0].rev).toBe(2);
    expect((await save(A, [{ slot: slot(1), value: "v1.old", rev: 1 }]))[0]).toEqual({ slot: slot(1), rev: 2, conflict: "v1.bbb" });
    expect((await save(A, [{ slot: slot(1), value: "v1.new", rev: 0 }]))[0].conflict).toBe("v1.bbb");
    expect((await as(A, "select value_enc from public.records")).rows).toEqual([{ value_enc: "v1.bbb" }]);
  });
  it("numbers every save, so a device can ask for what's new", async () => {
    const before = Number((await as(A, "select max(seq) m from public.records")).rows[0].m);
    await save(A, [{ slot: slot(2), value: "v1.x", rev: 0 }, { slot: slot(1), value: "v1.late", rev: 0 }, { slot: slot(3), value: "v1.y", rev: 0, removed: true }]);
    const rows = (await as(A, "select slot, removed, seq from public.records where seq > $1 order by seq", [before])).rows;
    expect(rows.map((r) => [r.slot, r.removed, Number(r.seq) - before])).toEqual([[slot(2), false, 1], [slot(3), true, 2]]); // the conflict took no number
  });
  it("saves two hundred at once", async () => {
    const r = await save(A, Array.from({ length: 200 }, (_, i) => ({ slot: slot(1000 + i), value: "v1.z", rev: 0 })));
    expect(r).toHaveLength(200); expect(r.every((x: any) => x.rev === 1)).toBe(true);
  });
});

describe("keeping people apart", () => {
  it("hides everything of A's from B and from visitors", async () => {
    await as("server", "insert into public.witnesses (user_id,year,place,name_enc,token_hash,token_enc,expires_at) values ($1,2026,1,'n','h1','t',now()+interval '60 days')", [A]);
    await as("server", "insert into public.ai_calls (user_id,scope,kind) values ($1,'s','reader')", [A]);
    await as("server", "insert into public.look_links (user_id,token_hash,token_enc) values ($1,'look-a','enc')", [A]);
    await as("server", "insert into public.looks (user_id,body_enc) values ($1,'sealed')", [A]);
    for (const t of ["profiles", "records", "witnesses", "ai_calls", "look_links", "looks"]) {
      expect((await as(B, `select 1 from public.${t} where user_id = $1`, [A])).rows, `B sees A's ${t}`).toHaveLength(0);
      await fails(as("anon", `select 1 from public.${t}`), /permission denied/);
    }
    expect((await as(A, "select token_hash from public.look_links")).rows).toEqual([{ token_hash: "look-a" }]);
    await fails(as(A, "select 1 from public.rate_hits"), /permission denied/);
  });
  it("lets nobody write around the save function", async () => {
    await save(B, [{ slot: slot(1), value: "v1.bens", rev: 0 }]); // the same slot name, but his own row
    expect((await as(A, "select value_enc from public.records where slot = $1", [slot(1)])).rows).toEqual([{ value_enc: "v1.bbb" }]);
    await fails(as(A, "insert into public.records (user_id,slot,value_enc,seq) values ($1,$2,'x',1)", [A, slot(9)]), /permission denied/);
    await fails(as(A, "update public.records set value_enc='x'"), /permission denied/);
    await fails(as(A, "update public.witnesses set reply_enc='forged'"), /permission denied/);
    await fails(as(A, "delete from public.ai_calls"), /permission denied/);
    await fails(as(A, "insert into public.looks (user_id,body_enc) values ($1,'x')", [A]), /permission denied/);
    await fails(as(A, "update public.looks set body_enc='forged'"), /permission denied/);
    await fails(as(A, "insert into public.look_links (user_id,token_hash,token_enc) values ($1,'h','t')", [A]), /permission denied/);
    await fails(save(C, [{ slot: slot(1), value: "x", rev: 0 }]), /not_agreed/);
  });
  it("keeps the server's own functions to the server", async () => {
    for (const f of ["reserve_ai_call('" + A + "','s','reader',99,99)", "allow_hit('x',1,1)", "take_week_emails()", "tidy()"])
      for (const who of [A, "anon"]) await fails(as(who, `select * from public.${f}`), /permission denied/);
    await fails(as("anon", "select public.save_records('[]')"), /permission denied/);
  });
  it("allows one live link per person asked", async () => {
    const add = (h: string) => as("server", "insert into public.witnesses (user_id,year,place,name_enc,token_hash,token_enc,expires_at) values ($1,2026,1,'n',$2,'t',now()+interval '60 days')", [A, h]);
    await fails(add("h2"), /duplicate key/);
    await as("server", "update public.witnesses set revoked_at = now() where token_hash = 'h1'"); await add("h2");
  });
});

describe("limits", () => {
  const book = (kind: string, limit: number, cap = 1e9) => as("server", "select public.reserve_ai_call($1,'w1',$2,$3,$4) id", [B, kind, limit, cap]).then((r) => r.rows[0].id);
  it("needs both switches: theirs and yours", async () => {
    await fails(book("week_note", 1), /ai_off/);
    await as(B, "update public.profiles set ai_on = true where user_id = $1", [B]); await fails(book("week_note", 1), /ai_off/);
    await as("server", "update public.profiles set ai_allowed = true where user_id = $1", [B]); await book("week_note", 1);
  });
  it("stops at the limit, and failed calls don't count", async () => {
    const one = await book("argue", 2); await book("argue", 2); await fails(book("argue", 2), /limit_reached/);
    await as("server", "update public.ai_calls set status='failed' where id=$1", [one]); await book("argue", 2); await fails(book("argue", 2), /limit_reached/);
    await as("server", "update public.ai_calls set created_at = now() - interval '11 minutes' where user_id=$1", [B]); await book("argue", 2);
  });
  it("stops at the month's budget", async () => {
    await as("server", "update public.ai_calls set status='ok', cost_micros=600000 where user_id=$1", [B]);
    await fails(book("reader", 9, 1_000_000), /month_cap_reached/); await book("reader", 9, 1e9);
  });
  it("slows down repeat visitors", async () => {
    const hit = () => as("server", "select public.allow_hit('b',2,60) ok").then((r) => r.rows[0].ok);
    expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
  });
});

describe("the daily job", () => {
  it("emails each person once, on their own calendar's day", async () => {
    const today = (tz: string) => as("server", "select extract(dow from now() at time zone $1)::int d", [tz]).then((r) => r.rows[0].d as number);
    await as(A, "update public.profiles set week_email = true, week_ends = $1 where user_id = $2", [await today("Africa/Nairobi"), A]);
    await as(B, "update public.profiles set week_email = true, week_ends = $1 where user_id = $2", [((await today("America/New_York")) + 3) % 7, B]);
    const take = () => as("server", "select first_name from public.take_week_emails()").then((r) => r.rows);
    expect(await take()).toEqual([{ first_name: "Asha" }]);
    expect(await take()).toEqual([]);
  });
  it("tidies up", async () => {
    await as("server", "update public.witnesses set revoked_at = now() - interval '31 days'"); await as("server", "insert into public.rate_hits values ('old', now() - interval '3 days')");
    await as("server", "select public.tidy()");
    expect((await as("server", "select (select count(*)::int from public.witnesses) w, (select count(*)::int from public.rate_hits where bucket='old') h")).rows[0]).toEqual({ w: 0, h: 0 });
  });
});

describe("leaving", () => {
  it("deletes every trace with the account", async () => {
    await db.query("delete from auth.users where id = $1", [A]);
    for (const t of ["profiles", "records", "witnesses", "ai_calls", "look_links", "looks"]) expect((await db.query<any>(`select count(*)::int n from public.${t} where user_id = $1`, [A])).rows[0].n, t).toBe(0);
    expect((await db.query<any>("select count(*)::int n from public.records")).rows[0].n).toBe(1);
  });
});
