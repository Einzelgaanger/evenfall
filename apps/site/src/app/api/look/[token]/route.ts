import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "node:crypto";
import { cors, dataReady, preflight } from "@/lib/server/cors";
import { findLink, LOOK_MAX, LOOK_MIN, saveLook } from "@/lib/server/looks";
import { admin } from "@/lib/server/person";

export const OPTIONS = () => preflight();

async function tokenOf(ctx: RouteContext<"/api/look/[token]">) {
  return (await ctx.params).token;
}

export async function GET(_req: Request, ctx: RouteContext<"/api/look/[token]">) {
  if (!dataReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const userId = await findLink(await tokenOf(ctx));
  if (!userId) return cors(NextResponse.json({ error: "gone" }, { status: 404 }));
  const { data } = await admin().from("profiles").select("first_name").eq("user_id", userId).maybeSingle();
  return cors(NextResponse.json({ name: data?.first_name || null }, { headers: { "Cache-Control": "no-store" } }));
}

export async function POST(req: Request, ctx: RouteContext<"/api/look/[token]">) {
  if (!dataReady()) return cors(NextResponse.json({ error: "not_ready" }, { status: 503 }));
  const token = await tokenOf(ctx);
  const userId = await findLink(token);
  if (!userId) return cors(NextResponse.json({ error: "gone" }, { status: 404 }));
  const input = z.object({ text: z.string().trim().min(LOOK_MIN).max(LOOK_MAX) }).safeParse(await req.json().catch(() => null));
  if (!input.success) return cors(NextResponse.json({ error: "short" }, { status: 400 }));
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const bucket = createHash("sha256").update(`look|${ip}|${token}`).digest("hex");
  const { data: allowed, error } = await admin().rpc("allow_hit", { p_bucket: bucket, p_max: 12, p_minutes: 60 });
  if (error || !allowed) return cors(NextResponse.json({ error: "try_again" }, { status: 429 }));
  try {
    await saveLook(userId, input.data.text);
    return cors(NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } }));
  } catch {
    console.error("look save failed");
    return cors(NextResponse.json({ error: "try_again" }, { status: 503 }));
  }
}
