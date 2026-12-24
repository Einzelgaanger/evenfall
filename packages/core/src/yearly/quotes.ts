// lib/quotes.ts
// Claude is asked to quote people exactly. Drop any quote that isn't really in their own words.
const flat = (s: string) =>
  s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

export function realQuotes(quotes: string[], ownWords: string) {
  const all = flat(ownWords);
  return quotes.filter((q) => {
    const f = flat(q).replace(/^["']+|["'.…]+$/g, "");
    return f.length > 7 && all.includes(f);
  });
}
