// src/lib/server/person.ts
// Who is asking? The app sends its Supabase token with every request. The same token opens the person's own database connection,
// so the database's rules apply even if a route forgets to check something.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Db } from "./records";

const env = (k: string) => { const v = process.env[k]; if (!v) throw new Error(`${k} is missing`); return v; };

export async function person(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const supa = createClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY"), { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.getClaims(token);
  if (error || !data?.claims.sub) return null;
  const db: Db = {
    save: async (rows) => { const { data, error } = await supa.rpc("save_records", { p_records: rows }); if (error) throw error; return data; },
    since: async (after, limit) => { const { data, error } = await supa.from("records").select("slot, value_enc, rev, seq").gt("seq", after).order("seq").limit(limit); if (error) throw error; return data; },
  };
  return { id: data.claims.sub, supa, db };
}
// For the few things only the server may do: ai_allowed, witnesses, deleting an account. Never send this key to the app.
export const admin = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
