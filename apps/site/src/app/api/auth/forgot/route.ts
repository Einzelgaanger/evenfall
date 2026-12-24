import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { accountsReady, cors, preflight } from "@/lib/server/cors";
import { siteOrigin } from "@/lib/server/origin";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const input = z.object({ email: z.string().email().max(120) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "bad_email" }, { status: 400 }));
  const origin = siteOrigin(req);
  if (!origin) return cors(NextResponse.json({ error: "try_again" }, { status: 503 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await supa.auth.resetPasswordForEmail(input.data.email, { redirectTo: `${origin}/reset` });
  if (error) { console.error("reset mail failed", error.status ?? error.code ?? "unknown"); return cors(NextResponse.json({ error: "try_again" }, { status: 503 })); }
  return cors(NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } }));
}
