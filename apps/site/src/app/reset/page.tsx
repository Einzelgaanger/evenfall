"use client";
import { useEffect, useState } from "react";
import { ACCOUNT, APP } from "@app/core";
import { AccountSky } from "../AccountSky";

export default function Reset() {
  const [token, setToken] = useState(""), [password, setPassword] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
    const access = hash.get("access_token") || "";
    if (hash.get("type") === "recovery" && access) setToken(access);
    else setNote(ACCOUNT.resetBad);
    history.replaceState(null, "", "/reset");
  }, []);
  const save = async () => {
    setBusy(true); setNote("");
    const res = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ password }) });
    const data = await res.json().catch(() => ({})) as { error?: string };
    setBusy(false);
    if (!res.ok) return setNote(data.error === "weak" ? ACCOUNT.weak : data.error === "sign_in" ? ACCOUNT.resetBad : ACCOUNT.tryAgain);
    setDone(true);
  };
  return (
    <main className="account">
      <AccountSky />
      <div className="account-copy">
        <p className="brand">{APP.name}</p>
        <h1>{done ? ACCOUNT.resetDone : ACCOUNT.newPassword}</h1>
        {done ? <p><a className="btn" href="/app/sign-in">{ACCOUNT.signIn}</a></p> : token ? <>
          <label className="stack">{ACCOUNT.newPassword}
            <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label={ACCOUNT.newPassword} />
          </label>
          <p>{ACCOUNT.passwordHelp}</p>
          <button type="button" className="btn" disabled={busy || password.length < 8} onClick={() => void save()}>{ACCOUNT.savePassword}</button>
        </> : <p><a href="/app/sign-in">{ACCOUNT.backToSignIn}</a></p>}
        {note ? <p>{note}</p> : null}
      </div>
    </main>
  );
}
