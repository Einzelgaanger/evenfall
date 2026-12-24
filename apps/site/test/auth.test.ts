import { expect, it } from "vitest";
import { accountsReady } from "../src/lib/server/cors";
import { siteOrigin } from "../src/lib/server/origin";
import { recordKey } from "../src/lib/server/records";
import { passwordOk } from "../src/lib/password";

it("knows when account settings are missing", () => {
  const before = { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY };
  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_PUBLISHABLE_KEY;
  expect(accountsReady()).toBe(false);
  process.env.SUPABASE_URL = "https://example.supabase.co"; process.env.SUPABASE_PUBLISHABLE_KEY = "pub";
  expect(accountsReady()).toBe(true);
  if (before.url) process.env.SUPABASE_URL = before.url; else delete process.env.SUPABASE_URL;
  if (before.key) process.env.SUPABASE_PUBLISHABLE_KEY = before.key; else delete process.env.SUPABASE_PUBLISHABLE_KEY;
});

it("asks for a password of at least eight characters", () => {
  expect(passwordOk("short")).toBe(false);
  expect(passwordOk("longenough")).toBe(true);
  expect(passwordOk("x".repeat(73))).toBe(false);
});

it("keeps a yearly sitting with the account, and turns away a made-up key", () => {
  expect(recordKey("year/2026/gather")).toBe(true);
  expect(recordKey("year/2026/checkins")).toBe(true);
  expect(recordKey("year/2026/nope!")).toBe(false);
});

it("sends a password reset back to the site that asked", () => {
  const req = new Request("https://evenfall-6345.onrender.com/api/auth/forgot", { headers: { host: "evenfall-6345.onrender.com", "x-forwarded-proto": "https" } });
  expect(siteOrigin(req)).toBe("https://evenfall-6345.onrender.com");
  expect(siteOrigin(new Request("http://localhost:3000/api/auth/forgot", { headers: { host: "localhost:3000" } }))).toBe("http://localhost:3000");
});
