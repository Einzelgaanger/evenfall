import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { passwordOk } from "@/lib/password";
import { accountsReady, cors, dataReady, preflight } from "@/lib/server/cors";
import { admin } from "@/lib/server/person";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady() || !dataReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const input = z.object({ password: z.string().max(72) }).safeParse(await req.json().catch(() => null));
  if (!input.success || !passwordOk(input.data.password)) return cors(NextResponse.json({ error: "weak" }, { status: 400 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.getUser(token);
  if (error || !data.user) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const updated = await admin().auth.admin.updateUserById(data.user.id, { password: input.data.password });
  if (updated.error) { console.error("password change failed", updated.error.status ?? updated.error.code ?? "unknown"); return cors(NextResponse.json({ error: "try_again" }, { status: 503 })); }
  return cors(NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } }));
}
