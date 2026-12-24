// Everything lives in one small table on the phone. store.tsx is the only file that talks to this one.
import * as SQLite from 'expo-sqlite';
import type { Rec } from '@app/core';

const db = SQLite.openDatabaseSync('evenings.db');
db.execSync('create table if not exists recs (key text primary key not null, json text not null)');

export const load = async (): Promise<Rec[]> => (await db.getAllAsync<{ json: string }>('select json from recs')).map((r) => JSON.parse(r.json));
export async function save(recs: Rec[]) {
  await db.withExclusiveTransactionAsync(async (t) => { for (const r of recs) await t.runAsync('insert or replace into recs (key, json) values (?, ?)', r.key, JSON.stringify(r)); });
}
export const clear = () => db.execAsync('delete from recs');
