import { NextResponse } from "next/server";
import { person } from "@/lib/server/person";
import { dataReady, cors, preflight } from "@/lib/server/cors";
import { ownerLink } from "@/lib/server/looks";

export const OPTIONS = () => preflight();
export async function POST(req: Request) {
  if (!dataReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const who = await person(req);
  if (!who) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const { data } = await who.supa.from("profiles").select("agreed_at").eq("user_id", who.id).maybeSingle();
  if (!data?.agreed_at) return cors(NextResponse.json({ error: "not_agreed" }, { status: 403 }));
  try {
    return cors(NextResponse.json({ token: await ownerLink(who.id) }, { headers: { "Cache-Control": "no-store" } }));
  } catch {
    console.error("look link failed");
    return cors(NextResponse.json({ error: "try_again" }, { status: 503 }));
  }
}
