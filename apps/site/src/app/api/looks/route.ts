import { NextResponse } from "next/server";
import { person } from "@/lib/server/person";
import { dataReady, cors, preflight } from "@/lib/server/cors";
import { ownerLooks } from "@/lib/server/looks";

export const OPTIONS = () => preflight();
export async function GET(req: Request) {
  if (!dataReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const who = await person(req);
  if (!who) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  try {
    return cors(NextResponse.json({ looks: await ownerLooks(who.id) }, { headers: { "Cache-Control": "no-store" } }));
  } catch {
    console.error("looks failed");
    return cors(NextResponse.json({ error: "try_again" }, { status: 503 }));
  }
}
