"use client";
import { useEffect, useState } from "react";
import { INSTALL } from "@app/core";

type Prompt = Event & { prompt: () => Promise<void> };

export function Install() {
  const [prompt, setPrompt] = useState<Prompt | null>(null), [ios, setIos] = useState(false), [standalone, setStandalone] = useState(false);
  useEffect(() => {
    setStandalone(window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && !!(navigator as Navigator & { standalone?: boolean }).standalone));
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as Prompt); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js");
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  if (standalone) return <p>{INSTALL.ready}</p>;
  return (
    <p className="install">
      {INSTALL.lead}{" "}
      {prompt ? <button type="button" className="quiet" onClick={() => void prompt.prompt().then(() => setPrompt(null))}>{INSTALL.action}</button> : ios ? INSTALL.iphone : null}
    </p>
  );
}
