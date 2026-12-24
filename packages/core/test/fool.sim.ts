// How often does the pattern finder see things that aren't there? Run with: npx vitest run test/fool.sim.ts
import { it } from "vitest";
import { patterns, PATTERN, type Factor } from "../src/stats";
import { addDays, weekday } from "../src/schedule";
import type { Day } from "../src/types";

let seed = 1; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const WD = [0.5, -0.3, 0, 0, -0.1, 0.1, 0.4];
function person(n: number, effect: number, factors = 12) {
  const kinds = Array.from({ length: factors }, () => ({ base: 0.15 + 0.5 * rnd(), stick: rnd() < 0.5 ? 0.6 : 0, days: rnd() < 0.5 ? [0, 1, 2, 3, 4, 5, 6].filter(() => rnd() < 0.45) : null }));
  const prev = kinds.map(() => 0); let ar = 0, away = 0; const days: Day[] = [];
  for (let i = 0; i < n; i++) {
    const date = addDays("2026-01-01", i), w = weekday(date);
    ar = 0.5 * ar + Math.sqrt(1 - 0.25) * gauss();
    const marks: Record<string, number> = {};
    kinds.forEach((k, j) => { const p = k.days ? (k.days.includes(w) ? 0.75 : 0.08) : k.base; const v = rnd() < k.stick ? prev[j] : rnd() < p ? 1 : 0; prev[j] = v; if (v) marks["m" + j] = 1; });
    const latent = 0.3 + WD[w] + 0.9 * ar + (marks.m0 ? effect : 0);
    if (away > 0) { away--; continue; } if (rnd() < 0.03) { away = Math.floor(rnd() * 5); continue; } if (rnd() < 0.07) continue;
    days.push({ date, closed: true, feel: Math.max(-2, Math.min(2, Math.round(latent))) as Day["feel"], sleep: null, three: [], marks, things: [], people: [], line: "", asked: null });
  }
  return days;
}
const F: Factor[] = Array.from({ length: 12 }, (_, j) => ({ id: "m" + j, name: "m" + j, on: (d) => !!d.marks["m" + j] }));
const m = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length, v = (x: number[]) => { const q = m(x); return x.reduce((a, b) => a + (b - q) ** 2, 0) / (x.length - 1); };
function simple(days: Day[], rule: "gap" | "t") { return F.filter((f) => { const a = days.filter((d) => f.on(d)).map((d) => d.feel as number), b = days.filter((d) => !f.on(d)).map((d) => d.feel as number); if (a.length < 12 || b.length < 12) return false; const g = m(a) - m(b); return rule === "gap" ? Math.abs(g) >= PATTERN.gap : Math.abs(g) / Math.sqrt(v(a) / a.length + v(b) / b.length) > 1.97; }).length; }
it("fools", { timeout: 600000 }, () => {
  for (const n of [90, 180, 365]) {
    const N = 600; let gap = 0, t = 0, ours = 0;
    for (let i = 0; i < N; i++) { const d = person(n, 0); if (simple(d, "gap")) gap++; if (simple(d, "t")) t++; if (patterns(d, F).length) ours++; }
    console.log(`${n} days, nothing real: difference of 0.4 ${(100 * gap / N).toFixed(0)}%  t-test ${(100 * t / N).toFixed(0)}%  ours ${(100 * ours / N).toFixed(1)}%`);
    for (const e of [0.4, 0.7, 1.0]) { let hit = 0; for (let i = 0; i < 200; i++) if (patterns(person(n, e), F).some((p) => p.id === "m0")) hit++; console.log(`   real effect ${e}: found in ${(hit / 2).toFixed(0)}%`); }
  }
});
