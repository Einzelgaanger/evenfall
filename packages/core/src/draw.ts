// draw.ts
// The geometry of the pictures. No colours and no React: components turn these numbers into SVG.
import type { DateKey } from "./types";
import { addDays, daysBetween } from "./schedule";

const f = (n: number) => Math.round(n * 100) / 100;
export type Tone = "up2" | "up1" | "zero" | "down1" | "down2";
export const TONES: Tone[] = ["down2", "down1", "zero", "up1", "up2"];
export const tone = (feel: number): Tone => (feel >= 1.5 ? "up2" : feel >= 0.5 ? "up1" : feel > -0.5 ? "zero" : feel > -1.5 ? "down1" : "down2");

/* ---- the sky: one ray a day around a half circle ---- */
// Out from the line is a better day, in towards the middle is a harder one. The same picture for a week, a month, a quarter or a year.
// rays[i] is the i-th day: a feeling, null for a day with nothing, or undefined for a day that hasn't happened.
export function sky(rays: (number | null | undefined)[], width: number, small = width < 620) {
  const w = Math.max(280, width), n = rays.length;
  const pad = small ? 18 : 34; // room for the month letters
  const out = small ? w * 0.115 : Math.min(120, w * 0.095), inn = out * 0.62;
  const R = Math.min((w - 2 * pad) / 2 - out, small ? 1e9 : 330);
  const cx = w / 2, cy = pad + out + R, h = cy + 14;
  const step = Math.PI / n;
  const angle = (i: number) => Math.PI - (i + 0.5) * step; // January on the left
  const at = (a: number, r: number) => [f(cx + r * Math.cos(a)), f(cy - r * Math.sin(a))] as const;
  const thick = Math.max(0.9, Math.min(small ? 13 : 20, R * step * 0.62));

  const paths: Record<Tone, string> = { up2: "", up1: "", zero: "", down1: "", down2: "" };
  const gaps: { x: number; y: number }[] = [], ahead: { x: number; y: number }[] = [];
  let sun: { x: number; y: number; i: number } | null = null;
  rays.forEach((v, i) => {
    const a = angle(i), [x, y] = at(a, R);
    if (v === undefined) { ahead.push({ x, y }); return; }
    sun = { x, y, i };
    if (v === null) { gaps.push({ x, y }); return; }
    // A level day still shows, as a short stub on both sides of the line.
    const from = v >= 0 ? R - (v === 0 ? 3 : 0) : R - (inn * -v) / 2, to = v > 0 ? R + (out * v) / 2 : R + (v === 0 ? 3 : 0);
    const [x1, y1] = at(a, from), [x2, y2] = at(a, to);
    paths[tone(v)] += `M${x1} ${y1}L${x2} ${y2}`;
  });
  const [lx, ly] = at(Math.PI, R), [rx, ry] = at(0, R);
  return {
    w, h, cx, cy, R, out, inn, thick, paths, gaps, ahead, sun: sun as { x: number; y: number; i: number } | null,
    line: `M${lx} ${ly}A${f(R)} ${f(R)} 0 0 1 ${rx} ${ry}`,
    label: (i: number, r = R + out + (small ? 9 : 16)) => { const [x, y] = at(angle(i), r); return { x, y }; }, // where a word above day i goes
    // Which day is under a finger or a mouse. Null when it's nowhere near the line.
    hit: (px: number, py: number) => {
      const dx = px - cx, dy = cy - py, r = Math.hypot(dx, dy);
      if (dy < -12 || r < R - inn - 24 || r > R + out + 30) return null;
      return Math.max(0, Math.min(n - 1, Math.floor((Math.PI - Math.atan2(Math.max(dy, 0), dx)) / step)));
    },
  };
}
export type Sky = ReturnType<typeof sky>;

/* ---- where the sun is ---- */
// t from 0 (left end) to 1 (right end) of a half circle.
export const onArc = (t: number, cx: number, cy: number, r: number) => ({ x: f(cx - r * Math.cos(Math.PI * t)), y: f(cy - r * Math.sin(Math.PI * t)) });
// The day's own arc: from 6 in the morning until the evening opens. After that the sun is down.
export const dayArc = (minutes: number, opens: number) => Math.max(0, Math.min(1, (minutes - 360) / Math.max(60, opens - 360)));

/* ---- lines and columns ---- */
export function line(values: (number | null)[], w: number, h: number, lo: number, hi: number, pad = 0) {
  const x = (i: number) => f(pad + ((w - 2 * pad) * i) / Math.max(1, values.length - 1));
  const y = (v: number) => f(h - ((v - lo) / (hi - lo)) * h);
  let d = "", area = "", open = false, start = 0;
  const base = y(Math.max(lo, Math.min(hi, 0)));
  values.forEach((v, i) => {
    if (v === null) { if (open) area += `L${x(i - 1)} ${base}L${x(start)} ${base}Z`; open = false; return; }
    if (!open) { d += `M${x(i)} ${y(v)}`; area += `M${x(i)} ${y(v)}`; start = i; open = true; } else { d += `L${x(i)} ${y(v)}`; area += `L${x(i)} ${y(v)}`; }
  });
  if (open) area += `L${x(values.length - 1)} ${base}L${x(start)} ${base}Z`;
  return { d, area, x, y, base, index: (px: number) => Math.max(0, Math.min(values.length - 1, Math.round(((px - pad) / Math.max(1, w - 2 * pad)) * (values.length - 1)))) };
}

// Bars above and below a middle line, for -2 to +2. A bar's outer end is rounded, the end on the line is square.
export function columns(values: (number | null)[], w: number, h: number, max = 2, widest = 24) {
  const slot = w / values.length, bw = Math.min(widest, slot * 0.62), mid = h / 2;
  return values.map((v, i) => {
    const x = f(slot * i + (slot - bw) / 2);
    if (v === null) return { x, w: f(bw), cx: f(slot * (i + 0.5)), d: "", y: mid, v };
    const len = Math.max(2, (Math.abs(v) / max) * (mid - 2)), r = Math.min(4, bw / 2, len), up = v >= 0, y = up ? mid - len : mid + len;
    const d = up
      ? `M${x} ${f(mid)}V${f(y + r)}Q${x} ${f(y)} ${f(x + r)} ${f(y)}H${f(x + bw - r)}Q${f(x + bw)} ${f(y)} ${f(x + bw)} ${f(y + r)}V${f(mid)}Z`
      : `M${x} ${f(mid)}V${f(y - r)}Q${x} ${f(y)} ${f(x + r)} ${f(y)}H${f(x + bw - r)}Q${f(x + bw)} ${f(y)} ${f(x + bw)} ${f(y - r)}V${f(mid)}Z`;
    return { x, w: f(bw), cx: f(slot * (i + 0.5)), d, y: f(y), v };
  });
}

// Feelings for every day of a stretch, ready for sky(): undefined for the future, null for an empty day.
export const raysFor = (feel: Map<DateKey, number | null>, from: DateKey, to: DateKey, today: DateKey) =>
  Array.from({ length: daysBetween(from, to) + 1 }, (_, i) => { const d = addDays(from, i); return d > today ? undefined : feel.get(d) ?? null; });
