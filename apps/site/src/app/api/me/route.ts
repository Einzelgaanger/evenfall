import { NextResponse } from "next/server";
import { person } from "@/lib/server/person";
import { accountsReady, cors, preflight } from "@/lib/server/cors";

export const OPTIONS = () => preflight();

async function profile(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const who = await person(req);
  if (!who) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const { data } = await who.supa.from("profiles").select("first_name, agreed_at").eq("user_id", who.id).maybeSingle();
  if (!data) {
    const { error } = await who.supa.from("profiles").insert({ user_id: who.id, time_zone: "UTC" });
    if (error) { console.error("profile failed"); return cors(NextResponse.json({ error: "try_again" }, { status: 503 })); }
    return cors(NextResponse.json({ agreed: false, name: null }, { headers: { "Cache-Control": "no-store" } }));
  }
  return cors(NextResponse.json({ agreed: !!data.agreed_at, name: data.first_name }, { headers: { "Cache-Control": "no-store" } }));
}

export const GET = (req: Request) => profile(req);

export async function POST(req: Request) {
  if (!accountsReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const who = await person(req);
  if (!who) return cors(NextResponse.json({ error: "sign_in" }, { status: 401 }));
  const body = await req.json().catch(() => null) as { age?: boolean; agree?: boolean; name?: string } | null;
  if (!body?.age || !body.agree) return cors(NextResponse.json({ error: "not_agreed" }, { status: 400 }));
  // Upsert needs a table-wide UPDATE grant. The schema only grants the columns a person may change, so write those.
  const patch = { agreed_at: new Date().toISOString(), first_name: body.name?.slice(0, 60) || null, time_zone: "UTC" };
  const { data: existing } = await who.supa.from("profiles").select("user_id").eq("user_id", who.id).maybeSingle();
  const { error } = existing
    ? await who.supa.from("profiles").update(patch).eq("user_id", who.id)
    : await who.supa.from("profiles").insert({ user_id: who.id, ...patch });
  if (error) { console.error("agree failed"); return cors(NextResponse.json({ error: "try_again" }, { status: 503 })); }
  return cors(NextResponse.json({ agreed: true }, { headers: { "Cache-Control": "no-store" } }));
}
