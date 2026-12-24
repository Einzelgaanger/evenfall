import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { accountsReady, cors, preflight } from "@/lib/server/cors";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const input = z.object({ email: z.string().email().max(120), token: z.string().regex(/^\d{6}$/) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "bad_code" }, { status: 400 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.verifyOtp({ email: input.data.email, token: input.data.token, type: "email" });
  if (error || !data.session) { console.error("verify failed"); return cors(NextResponse.json({ error: "bad_code" }, { status: 401 })); }
  return cors(NextResponse.json({ access: data.session.access_token, refresh: data.session.refresh_token, email: data.user?.email ?? input.data.email }, { headers: { "Cache-Control": "no-store" } }));
}
