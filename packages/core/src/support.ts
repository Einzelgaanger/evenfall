// support.ts
// People who pick up. Fixed words and checked numbers only: nothing here is ever written by Claude.
// RING EVERY NUMBER before you launch, and again every December. These came from public listings on 24 December 2026 and nobody has rung them yet.
export const SUPPORT_CHECKED = "24 December 2026, from public listings. Not yet rung.";

export const SUPPORT = {
  title: "Someone to talk to",
  text: "If you’re thinking about ending your life or hurting yourself, or someone is hurting you, please talk to a person now. The review will keep.",
  danger: "If you’re in danger right now, call your local emergency number.",
  elsewhere: { label: "Find a helpline in your country", url: "https://findahelpline.com/" },
  link: "Need to talk to someone?",
  card: { title: "It’s been a heavy couple of weeks", text: "If it would help to talk to someone, there are people who pick up.", see: "See who", hide: "Not now" },
};
export type Line = { who: string; number: string; dial: string; when: string };
// Chosen from the time zone, and the person can change it. A country that isn't here shows the link above on its own.
export const LINES: Record<string, { name: string; zones: string[]; lines: Line[] }> = {
  KE: {
    name: "Kenya", zones: ["Africa/Nairobi"],
    lines: [
      { who: "Kenya Red Cross", number: "1199", dial: "1199", when: "Free, day and night" },
      { who: "Befrienders Kenya", number: "0722 178 177", dial: "+254722178177", when: "Call, SMS or WhatsApp, Monday to Friday, 9am to 5pm" },
      { who: "National helpline for gender-based violence", number: "1195", dial: "1195", when: "Free" },
    ],
  },
};
export const linesFor = (zone: string) => Object.values(LINES).find((c) => c.zones.includes(zone)) ?? null;
