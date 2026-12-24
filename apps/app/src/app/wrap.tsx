// The year Wrap. Full screen, one idea on each card. wrap() decides which cards there is enough for.
import { useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Platform, Pressable, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { columns, signed, wrap, WRAP_COPY, yearly, type Card } from '@app/core';
import { Field, T } from '@/ui/bits';
import { Dumbbell } from '@/ui/charts/Dumbbell';
import { leave } from '@/ui/leave';
import { PictureSky } from '@/ui/PictureSky';
import { sharePicture, sharePng } from '@/ui/picture';
import { Sky } from '@/ui/Sky';
import { Sun } from '@/ui/Sun';
import { WRAP, type WrapTone } from '@/ui/theme';
import { WrapDeck, type DeckCard } from '@/ui/WrapDeck';
import { clock, long, plural } from '@/ui/words';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { dayNow, useStore } from '@/store/store';

const TONE: Record<string, WrapTone> = { evenings: 'night', sky: 'night', months: 'dawn', weekdays: 'day', people: 'ember', things: 'dusk', opened: 'night', goals: 'day', marks: 'ember', numbers: 'dusk', pattern: 'dawn', lines: 'dusk', forecasts: 'day', title: 'night', short: 'dusk' };
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function YearWrap() {
  const { now, me, book, put, local } = useStore(), today = dayNow(now), w = wrapYear(now, me, today, (y) => closedIn(book.days, y));
  const [title, setTitle] = useState(() => local<string>('draft/wrap-title') ?? ''), [best, setBest] = useState(() => local<string>('draft/wrap-best') ?? '');
  const raw = useMemo(() => wrap(book, w.year, today, title).filter((c) => !me.hideFeel || !['sky', 'months', 'weekdays', 'pattern'].includes(c.id)), [book, w.year, today, title, me.hideFeel]);
  const width = Math.min(708, useWindowDimensions().width - 52);
  const pic = useRef<ComponentRef<typeof Svg>>(null);
  useEffect(() => { const t = setTimeout(() => { put([['draft/wrap-title', title], ['draft/wrap-best', best]]); }, 400); return () => clearTimeout(t); }, [title, best, put]);
  if (!w.open) return <View style={{ flex: 1, backgroundColor: WRAP.dusk.bg, padding: 24, justifyContent: 'center', gap: 12 }}><T kind="title" style={{ color: WRAP.dusk.ink }}>{`Your ${w.year} Wrap`}</T><T style={{ color: WRAP.dusk.ink }}>{`Opens 31 Dec at ${clock(w.opens.minutes)}.`}</T><Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ color: WRAP.dusk.soft }}>{WRAP_COPY.back}</T></Pressable></View>;
  const cards: DeckCard[] = raw.map((c) => ({
    id: c.id, tone: TONE[c.id] ?? 'dusk', big: c.id === 'title' ? undefined : (c.data as { big?: number }).big,
    title: c.id === 'title' ? title || WRAP_COPY.thatWas.replace('{year}', String(w.year)) : c.title,
    text: c.id === 'title' ? undefined : c.text,
    body: <Art card={c} width={width} today={today} year={w.year} best={best} setBest={setBest} title={title} setTitle={setTitle} pic={pic} />,
  }));
  return <WrapDeck year={w.year} cards={cards} />;
}

function Art({ card, width, today, year, best, setBest, title, setTitle, pic }: { card: Card; width: number; today: string; year: number; best: string; setBest: (s: string) => void; title: string; setTitle: (s: string) => void; pic: RefObject<ComponentRef<typeof Svg> | null> }) {
  const { book, me } = useStore(), data = card.data as Record<string, unknown>, tone = WRAP[TONE[card.id] ?? 'dusk'];
  if (card.id === 'sky') return me.hideFeel ? null : <Sky days={book.days} from={`${year}-01-01`} to={`${year}-12-31`} today={today} width={width} />;
  if (card.id === 'months') return <Bars rows={(data.months as { name: string; feel: number | null }[]).map((m) => ({ n: m.name[0], v: m.feel, label: m.name }))} width={width} max={1.6} ink={tone.ink} soft={tone.soft} line={tone.line} />;
  if (card.id === 'weekdays') return <Bars rows={(data.weekdays as { weekday: number; value: number | null }[]).map((d) => ({ n: DAYS[d.weekday], v: d.value, label: DAYS[d.weekday] }))} width={width} max={1.2} ink={tone.ink} soft={tone.soft} line={tone.line} />;
  if (card.id === 'people' || card.id === 'things') return <BarsList rows={(card.id === 'people' ? data.people : data.things) as { name: string; days: number }[]} ink={tone.ink} fill={tone.fill} track={tone.track} />;
  if (card.id === 'opened') {
    const things = (data.things as { id: string; name: string; start: string | null; end: string | null; state: yearly.Thing['state'] }[]).filter((t) => t.start && t.start <= `${year}-12-31` && (!t.end || t.end >= `${year}-01-01`)).map((t) => ({ id: t.id, name: t.name, start: (t.start! < `${year}-01-01` ? 'before' : t.start!.slice(5, 7)) as yearly.Thing['start'], end: (t.end ? t.end.slice(5, 7) : null) as yearly.Thing['end'], state: t.state, hours: null, feel: null }));
    const a = yearly.layout(width, 1000, things, Array(12).fill(null));
    return <View accessibilityLabel={`${things.length} things across the year`}><Svg width={width} height={a.height + 26}><Path d={`M0 ${a.height}H${width}`} stroke={tone.line} strokeWidth={1.5} />{a.arcs.map((q) => <Path key={q.id} d={q.d} fill="none" stroke={q.colour} strokeWidth={q.width} />)}{a.arcs.map((q) => (q.dot ? <Circle key={`${q.id}-d`} cx={q.dot.x} cy={q.dot.y} r={q.dot.r} fill={q.colour} /> : null))}<SvgText x={a.cx - a.R} y={a.height + 19} fill={tone.soft} fontSize={13}>January</SvgText><SvgText x={a.cx + a.R} y={a.height + 19} fill={tone.soft} fontSize={13} textAnchor="end">December</SvgText></Svg></View>;
  }
  if (card.id === 'goals') return <View style={{ gap: 18 }}>{(data.year as { text: string; share: number }[]).map((g) => <View key={g.text}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 14 }}><T style={{ color: tone.ink, flex: 1, fontSize: 18 }}>{g.text}</T><T kind="strong" style={{ color: tone.ink }}>{`${Math.round(100 * g.share)}%`}</T></View><View style={{ height: 8, backgroundColor: tone.track, marginTop: 8 }}><View style={{ height: 8, width: `${Math.max(0, Math.min(100, 100 * g.share))}%`, backgroundColor: tone.fill }} /></View></View>)}</View>;
  if (card.id === 'marks') return <View>{(data.marks as { name: string; count: number }[]).map((m, n) => <View key={m.name} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 12, borderTopWidth: n ? 1.5 : 0, borderColor: tone.line }}><T style={{ color: tone.ink, fontSize: 20 }}>{m.name}</T><T kind="strong" style={{ color: tone.ink, fontSize: n ? 40 : 68 }}>{String(m.count)}</T></View>)}</View>;
  if (card.id === 'numbers') return <View>{data.sleep ? <View style={{ paddingVertical: 16, borderBottomWidth: 1.5, borderColor: tone.line }}><T style={{ color: tone.ink }}>Sleep, a night</T><T kind="strong" style={{ color: tone.ink, fontSize: 42 }}>{String(data.sleep)}</T></View> : null}{(data.watches as { name: string; first: number | null; last: number | null }[]).map((n) => <View key={n.name} style={{ paddingVertical: 16, borderTopWidth: 1.5, borderColor: tone.line }}><T style={{ color: tone.ink }}>{n.name}</T><T kind="strong" style={{ color: tone.ink, fontSize: 42 }}>{`${n.first ?? '–'}  ${n.last ?? '–'}`}</T></View>)}</View>;
  if (card.id === 'pattern') return <View style={{ gap: 22 }}>{(data.patterns as { id: string; name: string; withIt: number; without: number }[]).map((p) => <View key={p.id}><T style={{ color: tone.ink, fontSize: 19 }}>{p.name}</T><Dumbbell a={p.without} b={p.withIt} lo={-2} hi={2} width={width} /><T kind="small" style={{ color: tone.soft }}>{`${signed(p.withIt)} with, ${signed(p.without)} without`}</T></View>)}</View>;
  if (card.id === 'lines') return <View accessibilityRole="radiogroup" accessibilityLabel="The day of the year">{(data.picks as { day: { date: string; line: string; feel: number | null } }[]).map((p) => <Pressable key={p.day.date} accessibilityRole="radio" aria-checked={best === p.day.date} onPress={() => setBest(p.day.date)} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12 }}>{me.hideFeel ? null : <Sun feel={p.day.feel} size={42} />}<View style={{ flex: 1 }}><T kind="line" style={{ color: tone.ink }}>{p.day.line}</T><T kind="small" style={{ color: tone.soft }}>{long(p.day.date)}</T></View></Pressable>)}</View>;
  if (card.id === 'forecasts') return <View>{(data.calls as { text: string; chance: number; outcome: string }[]).map((f, n) => <View key={f.text} style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderTopWidth: n ? 1 : 0, borderColor: tone.line }}><T kind="strong" style={{ color: tone.ink, width: 52 }}>{`${f.chance}%`}</T><T style={{ color: tone.ink, flex: 1 }}>{f.text}</T><T kind="strong" style={{ color: tone.ink }}>{f.outcome === 'yes' ? 'Yes' : 'No'}</T></View>)}</View>;
  if (card.id === 'title') {
    const lineDay = best ? book.days.find((d) => d.date === best) : null;
    const save = () => { if (Platform.OS === 'web') void sharePicture(book.days, year, today); else pic.current?.toDataURL((b64: string) => { void sharePng(b64, year); }); };
    return <View style={{ gap: 16 }}>{me.hideFeel ? <T kind="num" style={{ color: tone.ink, fontSize: 44 }}>{plural((data.evenings as number) ?? 0, 'evening')}</T> : <Sky days={book.days} from={`${year}-01-01`} to={`${year}-12-31`} today={today} width={width} big={String(year)} under={`${plural((data.evenings as number) ?? 0, 'evening')}`} readable={false} />}{lineDay?.line ? <T kind="line" style={{ color: tone.ink, fontSize: 22 }}>{lineDay.line}</T> : null}<Field value={title} onChangeText={setTitle} placeholder={WRAP_COPY.placeholder} accessibilityLabel={WRAP_COPY.title} maxLength={60} /><Pressable accessibilityRole="button" onPress={save} style={{ minHeight: 48, borderRadius: 999, backgroundColor: WRAP.ember.bg, alignItems: 'center', justifyContent: 'center' }}><T kind="strong" style={{ color: WRAP.ember.ink }}>{WRAP_COPY.save}</T></Pressable><T kind="small" style={{ color: tone.soft }}>{WRAP_COPY.picture}</T>{Platform.OS === 'web' ? null : <View style={{ position: 'absolute', left: -4000, top: 0 }} pointerEvents="none"><PictureSky ref={pic} days={book.days} year={year} today={today} /></View>}</View>;
  }
  return null;
}
function Bars({ rows, width, max, ink, soft, line }: { rows: { n: string; v: number | null; label: string }[]; width: number; max: number; ink: string; soft: string; line: string }) {
  const h = 210, cols = columns(rows.map((r) => r.v), width, h, max, 40);
  return <View accessible accessibilityLabel={rows.map((r) => `${r.label} ${r.v === null ? 'no reading' : signed(r.v)}`).join('. ')}><Svg width={width} height={236}><Path d={`M0 ${h / 2}H${width}`} stroke={line} strokeWidth={1.5} />{cols.map((b, i) => <Path key={i} d={b.d || 'M0 0'} fill={b.d ? ink : 'none'} />)}{cols.map((b, i) => <SvgText key={`n${i}`} x={b.cx} y={230} textAnchor="middle" fill={soft} fontSize={14}>{rows[i].n}</SvgText>)}</Svg></View>;
}
function BarsList({ rows, ink, fill, track }: { rows: { name: string; days: number }[]; ink: string; fill: string; track: string }) {
  const top = Math.max(...rows.map((r) => r.days), 1);
  return <View style={{ gap: 15 }}>{rows.map((r) => <View key={r.name}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T style={{ color: ink, flex: 1, fontSize: 18 }}>{r.name}</T><T kind="strong" style={{ color: ink }}>{String(r.days)}</T></View><View style={{ height: 10, backgroundColor: track, marginTop: 4 }}><View style={{ height: 10, width: `${(100 * r.days) / top}%`, backgroundColor: fill }} /></View></View>)}</View>;
}
