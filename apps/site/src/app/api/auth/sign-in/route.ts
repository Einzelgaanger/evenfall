import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { accountsReady, cors, preflight } from "@/lib/server/cors";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const input = z.object({ email: z.string().email().max(120), password: z.string().min(1).max(72) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "bad_password" }, { status: 400 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.signInWithPassword({ email: input.data.email, password: input.data.password });
  if (error || !data.session) { console.error("sign-in failed"); return cors(NextResponse.json({ error: "bad_password" }, { status: 401 })); }
  return cors(NextResponse.json({ access: data.session.access_token, refresh: data.session.refresh_token, email: data.user?.email ?? input.data.email }, { headers: { "Cache-Control": "no-store" } }));
}
