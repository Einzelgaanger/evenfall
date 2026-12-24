import { expect, it } from "vitest";
import { accountsReady } from "../src/lib/server/cors";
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
