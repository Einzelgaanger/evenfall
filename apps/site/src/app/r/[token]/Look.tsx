"use client";
import { useEffect, useState } from "react";
import { APP, LOOK } from "@app/core";

export function Look({ token }: { token: string }) {
  const [name, setName] = useState<string | null>(null), [gone, setGone] = useState(false), [text, setText] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  useEffect(() => {
    void fetch(`/api/look/${encodeURIComponent(token)}`).then(async (res) => {
      if (!res.ok) return setGone(true);
      const data = await res.json() as { name?: string | null };
      setName(data.name ?? null);
    }).catch(() => setGone(true));
  }, [token]);
  const send = async () => {
    setBusy(true); setNote("");
    const res = await fetch(`/api/look/${encodeURIComponent(token)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
    setBusy(false);
    if (res.status === 404) return setGone(true);
    if (!res.ok) return setNote(res.status === 400 ? LOOK.tooShort : LOOK.gone);
    setDone(true);
  };
  if (gone) return <main className="look"><p className="brand">{APP.name}</p><h1>{LOOK.gone}</h1></main>;
  if (done) return <main className="look"><p className="brand">{APP.name}</p><h1>{LOOK.thanks}</h1></main>;
  return (
    <main className="look">
      <p className="brand">{APP.name}</p>
      <h1>{LOOK.pageTitle}</h1>
      <p>{name ? LOOK.pageLead.replace("{name}", name) : LOOK.pageLeadAnon}</p>
      <p>{LOOK.short}</p>
      <label className="look-label">{LOOK.field}
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={8} />
      </label>
      <button type="button" className="btn look-send" disabled={busy || text.trim().length < 8} onClick={() => void send()}>{LOOK.send}</button>
      {note ? <p>{note}</p> : null}
    </main>
  );
}
