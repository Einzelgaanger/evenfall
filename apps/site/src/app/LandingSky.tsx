"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, daysBetween, feelWord, LAND, onArc, raysFor, sampleBook, sky, TONES, type DateKey } from "@app/core";

const FROM = "2026-01-01", TO = "2026-12-31";
const FEEL = { up2: "#ee744b", up1: "#b4674f", zero: "#5c8384", down1: "#417fae", down2: "#4aa0dd" } as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BOOK = sampleBook();
const DAYS = BOOK.days.filter((d) => d.closed);
const TODAY = (DAYS.at(-1)?.date ?? "2026-09-08") as DateKey;
const FEELS = new Map(DAYS.map((d) => [d.date, d.feel]));
const N = daysBetween(FROM, TO) + 1;

const long = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export function LandingSky() {
  const box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(360), [at, setAt] = useState<number | null>(null), [t, setT] = useState(0.72), [still, setStill] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setWidth(Math.max(280, Math.round(el.clientWidth)));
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
      const u = ((now - start) / 22000) % 2;
      setT(u < 1 ? u : 2 - u);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [still]);
  const k = useMemo(() => sky(raysFor(FEELS, FROM, TO, TODAY), width), [width]);
  const labels = useMemo(() => {
    const out: { i: number; s: string }[] = [];
    for (let i = 0; i < N; ) {
      const d = addDays(FROM, i), month = +d.slice(5, 7), next = month === 12 ? N : daysBetween(FROM, `${d.slice(0, 4)}-${String(month + 1).padStart(2, "0")}-01`);
      const len = next - i;
      out.push({ i: i + Math.floor(len / 2), s: width < 620 ? MONTHS[month - 1][0] : MONTHS[month - 1] });
      i = next;
    }
    return out;
  }, [width]);
  const sun = onArc(still ? Math.max(0, Math.min(1, daysBetween(FROM, TODAY) / Math.max(1, N - 1))) : t, k.cx, k.cy, k.R);
  const read = (clientX: number, clientY: number) => {
    const node = svg.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    setAt(k.hit(((clientX - r.left) / r.width) * k.w, ((clientY - r.top) / r.height) * k.h));
  };
  const date = at === null ? null : addDays(FROM, at), day = date ? BOOK.days.find((d) => d.date === date) : null;
  return (
    <div className="land-sky" ref={box}>
      <svg ref={svg} className={still ? "sky-draw still" : "sky-draw"} width={k.w} height={k.h} viewBox={`0 0 ${k.w} ${k.h}`} role="img" tabIndex={0} aria-label={`${DAYS.length} evenings, each drawn by how it felt`}
        onPointerDown={(e) => read(e.clientX, e.clientY)} onPointerMove={(e) => { if (e.buttons || e.pointerType === "mouse") read(e.clientX, e.clientY); }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          setAt((n) => Math.max(0, Math.min(N - 1, (n ?? 0) + (e.key === "ArrowRight" ? 1 : -1))));
        }}>
        <defs>
          <linearGradient id="land-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a2a2e" /><stop offset="1" stopColor="#185056" /></linearGradient>
        </defs>
        <rect width={k.w} height={k.h} fill="url(#land-sky)" />
        <path d={k.line} fill="none" stroke="#6fa5a2" strokeOpacity="0.55" />
        {k.gaps.map((q, i) => <circle key={`g${i}`} cx={q.x} cy={q.y} r={1.1} fill="#185056" stroke="#6fa5a2" />)}
        {TONES.map((tone) => (k.paths[tone] ? <path key={tone} d={k.paths[tone]} stroke={FEEL[tone]} strokeWidth={k.thick} fill="none" /> : null))}
        {labels.map((w) => { const q = k.label(w.i); return <text key={w.s + w.i} x={q.x} y={q.y + 4} textAnchor="middle" fontSize={13} fill="#b5d0cd">{w.s}</text>; })}
        <circle cx={sun.x} cy={sun.y} r={8} fill="#ff8d69" stroke="#185056" strokeWidth={3} />
        {at !== null ? <circle cx={k.label(at, k.R).x} cy={k.label(at, k.R).y} r={5} fill="none" stroke="#f4f9f7" strokeWidth={2} /> : null}
      </svg>
      <p className="land-read" aria-live="polite">{date ? `${long(date)}. ${date > TODAY ? LAND.notYet : day?.closed ? `${day.feel === null ? LAND.reviewed : feelWord(day.feel)}${day.line ? `. ${day.line}` : ""}` : LAND.notReviewed}` : LAND.touch}</p>
    </div>
  );
}
