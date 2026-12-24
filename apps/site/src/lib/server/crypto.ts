// src/lib/server/crypto.ts
// What people write is scrambled before it reaches the database, with a different key for each person.
// Runs on the server only. Losing DATA_KEY_V1 loses everything for good, so keep a copy somewhere safe.
import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes } from "node:crypto";

const CURRENT = "v1"; // to change keys: add DATA_KEY_V2, set this to "v2", then re-save old rows

function master(version: string) {
  const raw = Buffer.from(process.env[`DATA_KEY_${version.toUpperCase()}`] ?? "", "base64");
  if (raw.length !== 32) throw new Error(`DATA_KEY_${version.toUpperCase()} must be 32 bytes in base64`);
  return raw;
}
const keyFor = (userId: string, use: "value" | "slot", version: string) =>
  Buffer.from(hkdfSync("sha256", master(version), userId, `evenings:${use}`, 32));

// `where` ties the text to one place, for example "record|<slot>".
// Moved to another row, or another person, it won't open.
export function seal(userId: string, where: string, text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", keyFor(userId, "value", CURRENT), iv);
  c.setAAD(Buffer.from(where));
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return `${CURRENT}.${Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url")}`;
}

export function open(userId: string, where: string, sealed: string) {
  const [version, data] = sealed.split(".");
  const raw = Buffer.from(data, "base64url");
  const d = createDecipheriv("aes-256-gcm", keyFor(userId, "value", version), raw.subarray(0, 12));
  d.setAAD(Buffer.from(where));
  d.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
}

// The database never sees "day/2027-01-12", only this. Always made with v1, so it never moves.
export const slotFor = (userId: string, key: string) =>
  createHmac("sha256", keyFor(userId, "slot", "v1")).update(key).digest("base64url").slice(0, 27);

// Links for the three people. Send the token, store only its hash.
export const newToken = () => randomBytes(16).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
