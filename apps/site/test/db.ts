// A real Postgres inside the test, set up the way Supabase sets up its own.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

export const A = "00000000-0000-4000-8000-00000000000a", B = "00000000-0000-4000-8000-00000000000b", C = "00000000-0000-4000-8000-00000000000c";
export async function database() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claims', true)::json ->> 'sub', '')::uuid $$;
    grant usage on schema auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role; -- what older projects do
    insert into auth.users values ('${A}','a@x'),('${B}','b@x'),('${C}','c@x');`);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) await db.exec(readFileSync(new URL(file, dir), "utf8"));
  // Runs one statement as a given person, the way Supabase does.
  const as = async (who: string | "anon" | "server", sql: string, args: unknown[] = []) => {
    const role = who === "anon" ? "anon" : who === "server" ? "service_role" : "authenticated";
    return db.transaction(async (t) => {
      await t.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(role === "authenticated" ? { sub: who } : {})]);
      await t.exec(`set local role ${role}`);
      return t.query<any>(sql, args);
    });
  };
  return { db, as };
}
