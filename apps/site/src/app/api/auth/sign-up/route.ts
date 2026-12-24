import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { passwordOk } from "@/lib/password";
import { accountsReady, cors, preflight } from "@/lib/server/cors";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const input = z.object({ email: z.string().email().max(120), password: z.string().max(72) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "bad_email" }, { status: 400 }));
  if (!passwordOk(input.data.password)) return cors(NextResponse.json({ error: "weak" }, { status: 400 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.signUp({ email: input.data.email, password: input.data.password });
  if (error) {
    const taken = /already|registered|exists/i.test(error.message);
    console.error("sign-up failed");
    return cors(NextResponse.json({ error: taken ? "taken" : "try_again" }, { status: taken ? 409 : 503 }));
  }
  if (!data.session) return cors(NextResponse.json({ confirm: true }, { headers: { "Cache-Control": "no-store" } }));
  return cors(NextResponse.json({ access: data.session.access_token, refresh: data.session.refresh_token, email: data.user?.email ?? input.data.email }, { headers: { "Cache-Control": "no-store" } }));
}
