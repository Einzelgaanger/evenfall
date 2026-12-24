// The same three functions for the browser, on IndexedDB.
import type { Rec } from '@app/core';

const open = () => new Promise<IDBDatabase>((ok, no) => { const q = indexedDB.open('evenings', 1); q.onupgradeneeded = () => q.result.createObjectStore('recs', { keyPath: 'key' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const done = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); });

export async function load(): Promise<Rec[]> {
  if (typeof indexedDB === 'undefined') return [];
  const q = (await open()).transaction('recs').objectStore('recs').getAll();
  return new Promise((ok, no) => { q.onsuccess = () => ok(q.result as Rec[]); q.onerror = () => no(q.error); });
}
export async function save(recs: Rec[]) { const t = (await open()).transaction('recs', 'readwrite'); for (const r of recs) t.objectStore('recs').put(r); await done(t); }
export async function clear() { const t = (await open()).transaction('recs', 'readwrite'); t.objectStore('recs').clear(); await done(t); }
