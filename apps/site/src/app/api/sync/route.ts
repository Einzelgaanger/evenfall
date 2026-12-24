import { NextResponse } from "next/server";
import { person } from "@/lib/server/person";
import { sync, SyncIn } from "@/lib/server/records";
import { cors, preflight } from "@/lib/server/cors";

export const maxDuration = 30;
export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  const who = await person(req);
  if (!who) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const input = SyncIn.safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "bad_request" }, { status: 400 }));
  try {
    return cors(NextResponse.json(await sync(who.db, who.id, input.data), { headers: { "Cache-Control": "no-store" } }));
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "42501") return cors(NextResponse.json({ error: "not_agreed" }, { status: 403 }));
    console.error("sync failed", code ?? "unknown"); // never log what was being saved
    return cors(NextResponse.json({ error: "try_again" }, { status: 503 }));
  }
}
