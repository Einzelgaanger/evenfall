import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { accountsReady, cors, preflight } from "@/lib/server/cors";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const input = z.object({ refresh: z.string().min(10) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supa.auth.refreshSession({ refresh_token: input.data.refresh });
  if (error || !data.session) { console.error("refresh failed"); return cors(NextResponse.json({ error: "sign_in" }, { status: 401 })); }
  return cors(NextResponse.json({ access: data.session.access_token, refresh: data.session.refresh_token, email: data.user?.email ?? "" }, { headers: { "Cache-Control": "no-store" } }));
}
