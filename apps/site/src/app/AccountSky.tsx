"use client";
import { useEffect, useRef, useState } from "react";
import { onArc } from "@app/core";

export function AccountSky() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(390), [t, setT] = useState(0.42), [still, setStill] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setW(Math.max(280, Math.round(el.clientWidth)));
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(reduce.matches);
    apply();
    reduce.addEventListener("change", apply);
    return () => { watch.disconnect(); reduce.removeEventListener("change", apply); };
  }, []);
  useEffect(() => {
    if (still) return;
    let id = 0, start = performance.now();
    const tick = (now: number) => {
      const u = ((now - start) / 16000) % 2;
      setT(u < 1 ? u : 2 - u);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [still]);
  const R = Math.min(200, Math.max(110, w * 0.28)), CX = w / 2, CY = R + 28, h = CY + 32, sun = onArc(still ? 0.42 : t, CX, CY, R);
  return (
    <div className="account-sky" ref={box} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        <defs>
          <linearGradient id="account-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a2a2e" /><stop offset="1" stopColor="#185056" /></linearGradient>
          <clipPath id="account-sky-c"><rect x={-40} y={-40} width={w + 80} height={CY + 40} /></clipPath>
        </defs>
        <rect width={w} height={h} fill="url(#account-sky)" />
        <path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="none" stroke="#6fa5a2" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
        <g clipPath="url(#account-sky-c)"><circle cx={sun.x} cy={sun.y} r={18} fill="#ff8d69" /></g>
        <path d={`M0 ${CY}H${w}`} stroke="#6fa5a2" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
