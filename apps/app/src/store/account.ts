// Sign-in talks to our own routes. Tokens stay on this device. Nothing people write is logged.
import type { Rec } from '@app/core';
import { siteUrl } from '@/site';
import { load, save } from './disk';

export type Session = { access: string; refresh: string; email: string };
const KEY = 'draft/session';
const listeners = new Set<() => void>();
export function watchSession(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export async function loadSession(): Promise<Session | null> {
  const rec = (await load()).find((r) => r.key === KEY);
  return rec?.body && typeof rec.body === 'object' ? rec.body as Session : null;
}
export async function saveSession(session: Session | null) {
  const rec: Rec = { key: KEY, body: session, rev: 0, dirty: false, base: undefined };
  await save([rec]);
  listeners.forEach((fn) => fn());
}

async function call(path: string, body?: unknown, token?: string) {
  const res = await fetch(`${siteUrl()}${path}`, { method: body === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => ({})) as { error?: string };
  return { ok: res.ok, status: res.status, data };
}

async function keep(r: { ok: boolean; status: number; data: { error?: string } }) {
  if (r.ok && 'access' in r.data) await saveSession(r.data as unknown as Session);
  return r;
}
export async function signUp(email: string, password: string) {
  return keep(await call('/api/auth/sign-up', { email, password }));
}
export async function signIn(email: string, password: string) {
  return keep(await call('/api/auth/sign-in', { email, password }));
}
export async function forgotPassword(email: string) {
  return call('/api/auth/forgot', { email });
}
export async function changePassword(session: Session, password: string) {
  return call('/api/auth/password', { password }, session.access);
}
export async function refreshSession(session: Session) {
  const r = await call('/api/auth/refresh', { refresh: session.refresh });
  if (!r.ok) { await saveSession(null); return null; }
  const next = r.data as unknown as Session;
  await saveSession(next);
  return next;
}
export async function readProfile(session: Session) {
  return call('/api/me', undefined, session.access);
}
export async function agreeProfile(session: Session, name: string) {
  return call('/api/me', { age: true, agree: true, name }, session.access);
}
export async function postSync(session: Session, body: { after: number; changes: unknown[] }) {
  return call('/api/sync', body, session.access);
}
export async function makeLookLink(session: Session) {
  return call('/api/looks/link', {}, session.access);
}
export async function readLooks(session: Session) {
  return call('/api/looks', undefined, session.access);
}
