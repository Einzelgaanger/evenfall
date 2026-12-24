// lib/arcs.ts
// The half-circle picture. January is on the left, December on the right, one arc per thing in the ledger.
// Pure: give it a width and the things, get back shapes to draw. The component only turns these into SVG.
import { isOpen, type Thing } from "./calc";

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const ARC = { fresh: "#ff8d69", carried: "#ffd9ca", over: "#6fa5a2", empty: "#2f666b" } as const;

export type Arc = {
  id: string;
  name: string;
  d: string; // the arc itself
  width: number;
  colour: string;
  dot: { x: number; y: number; r: number } | null; // drawn at the end of anything finished
  along: string | null; // a path for the name to sit on, ending where the arc begins
  below: { x: number; y: number } | null; // or a spot under January, turned 90 degrees
};

export function layout(measured: number, viewport: number, things: Thing[], feel: (number | null)[]) {
  const width = Math.max(measured, 280); // a page that's still loading can measure 0 or 1
  const wide = viewport >= 1240; // the intro text sits to the left of the picture
  const mid = width >= 620; // names fit
  const R = wide ? Math.min(width * 0.33, 470) : Math.min(width / 2 - (mid ? 44 : 39), 400);
  const cx = wide ? width - R - Math.max(width * 0.05, 40) : width / 2;
  const height = R + (mid ? 34 : 26); // the flat edge of the half circle is the bottom of the drawing
  const rim = R - (mid ? 26 : 15); // the outermost arc
  const inner = wide ? 92 : mid ? 60 : 46; // room for the number in the middle

  // A point at radius r, f of the way through the year (0 = 1 January, 1 = 31 December).
  const X = (r: number, f: number) => cx - r * Math.cos(Math.PI * f);
  const Y = (r: number, f: number) => height - r * Math.sin(Math.PI * f);
  const path = (r: number, a: number, b: number) =>
    `M${X(r, a).toFixed(1)} ${Y(r, a).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${X(r, b).toFixed(1)} ${Y(r, b).toFixed(1)}`;

  const from = (t: Thing) => (t.start === "before" || t.start === null ? 0 : (Number(t.start) - 0.9) / 12);
  const rows = things
    .filter((t) => t.name.trim())
    .map((t) => ({ t, a: from(t), b: t.end ? Number(t.end) / 12 : 1 }))
    .sort((p, q) => q.a - p.a || q.b - p.b); // latest start outside, so names have room on the left

  const pitch = Math.min((rim - inner) / Math.max(rows.length, 9), mid ? 18 : 9);
  const stroke = Math.max(2.5, pitch * 0.6);
  const names = mid && pitch >= 12.5;

  const arcs: Arc[] = rows.map(({ t, a, b }, i) => {
    const r = rim - i * pitch - stroke / 2;
    const end = Math.max(b, a + 0.012); // never shorter than a dot
    const early = a <= 0.22; // starts too far left for its name to fit before it
    const stop = a - 9 / (Math.PI * r);
    return {
      id: t.id,
      name: t.name,
      d: path(r, a, end),
      width: t.start === null ? stroke * 0.34 : stroke, // thin until it has a start month
      colour: !isOpen(t) ? ARC.over : t.start === "before" || t.start === null ? ARC.carried : ARC.fresh,
      dot: t.state === "finished" ? { x: X(r, end), y: Y(r, end), r: stroke * 0.75 } : null,
      along: names && !early ? path(r - 4.5, Math.max(0, stop - 0.5), stop) : null,
      below: names && early ? { x: cx - r - 4.5, y: height + 13 } : null,
    };
  });

  const months = SHORT.map((label, i) => {
    const f = (i + 0.5) / 12, out = R + (mid ? 9 : 6), r0 = rim + (mid ? 9 : 6), v = feel[i];
    const len = v === null ? 0 : 2 + (v + 2) * (mid ? 3 : 1.8); // a longer ray is a better month
    return {
      label,
      x: X(out, f), y: Y(out, f) + 4,
      anchor: i < 5 ? "end" : i > 6 ? "start" : "middle",
      ray: v === null
        ? { dot: true as const, x: X(r0 + 2, f), y: Y(r0 + 2, f) }
        : { dot: false as const, x1: X(r0, f), y1: Y(r0, f), x2: X(r0 + len, f), y2: Y(r0 + len, f), colour: v > 0 ? "#ffc7b0" : "#8fbdb9" },
    };
  });

  return { width, height, cx, R, arcs, months, rings: rows.length ? [] : Array.from({ length: 9 }, (_, i) => path(rim - i * pitch, 0, 1)) };
}
