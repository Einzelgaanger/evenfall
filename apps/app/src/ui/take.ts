// Take everything with them: a document they can read, or the records as they are. Made on the phone. Nothing is logged.
import { Platform, Share } from 'react-native';
import { feelWord, hours, type Book } from '@app/core';
import { long, nameOf } from './words';

export function asMarkdown(book: Book, hideFeel: boolean) {
  const lines = ['# Evenfall', ''];
  for (const d of book.days.filter((x) => x.closed)) {
    lines.push(`## ${long(d.date)}`);
    if (!hideFeel && d.feel !== null) lines.push(feelWord(d.feel));
    if (d.sleep !== null) lines.push(`Slept ${hours(d.sleep)}`);
    if (d.line) lines.push('', d.line);
    if (d.asked?.answer) lines.push('', d.asked.answer);
    if (d.three.length) lines.push('', ...d.three.map((t) => `- ${t.text}${t.state ? ` (${t.state})` : ''}`));
    lines.push('');
  }
  for (const w of book.weeks) {
    lines.push(`## ${nameOf('week', w.period)}`);
    const star = w.star ? book.days.find((d) => d.date === w.star)?.line : '';
    if (star) lines.push(star);
    for (const x of [w.see, w.block, w.then, w.gave, w.took]) if (x) lines.push(x);
    lines.push('');
  }
  for (const m of book.months) {
    lines.push(`## ${nameOf('month', m.period)}${m.name ? `: ${m.name}` : ''}`);
    const star = m.star ? book.days.find((d) => d.date === m.star)?.line : '';
    if (star) lines.push(star);
    for (const x of [m.keep, m.stop, m.start]) if (x) lines.push(x);
    lines.push('');
  }
  for (const q of book.quarters) {
    lines.push(`## ${nameOf('quarter', q.period)}`);
    for (const x of [q.replay.title, q.replay.expected, q.replay.happened, q.replay.knew, q.replay.difference, q.replay.next, q.moved, q.instead, q.drop]) if (x) lines.push(x);
    lines.push('');
  }
  return lines.join('\n');
}

export async function handOver(name: string, text: string) {
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = name;
    a.click();
    return;
  }
  await Share.share({ message: text, title: name });
}
