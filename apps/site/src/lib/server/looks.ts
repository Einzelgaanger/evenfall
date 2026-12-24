// Shareable anonymous reviews. The token is hashed for lookup, and the writing is scrambled with the owner's key.
import "server-only";
import { hashToken, newToken, open, seal } from "./crypto";
import { admin } from "./person";

export const LOOK_MAX = 2000;
export const LOOK_MIN = 8;
export const tokenOk = (token: string) => /^[A-Za-z0-9_-]{16,64}$/.test(token);

export async function findLink(token: string) {
  if (!tokenOk(token)) return null;
  const { data } = await admin().from("look_links").select("user_id").eq("token_hash", hashToken(token)).maybeSingle();
  return data?.user_id ?? null;
}

export async function ownerLink(userId: string) {
  const { data } = await admin().from("look_links").select("token_enc").eq("user_id", userId).maybeSingle();
  if (data) return open(userId, "look-link", data.token_enc);
  const token = newToken();
  const { error } = await admin().from("look_links").insert({ user_id: userId, token_hash: hashToken(token), token_enc: seal(userId, "look-link", token) });
  if (error) {
    const again = await admin().from("look_links").select("token_enc").eq("user_id", userId).maybeSingle();
    if (again.data) return open(userId, "look-link", again.data.token_enc);
    throw error;
  }
  return token;
}

export async function ownerLooks(userId: string) {
  const { data, error } = await admin().from("looks").select("id, body_enc, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, text: open(userId, `look|${row.id}`, row.body_enc), at: row.created_at as string }));
}

export async function saveLook(userId: string, text: string) {
  const id = crypto.randomUUID();
  const { error } = await admin().from("looks").insert({ id, user_id: userId, body_enc: seal(userId, `look|${id}`, text) });
  if (error) throw error;
}
