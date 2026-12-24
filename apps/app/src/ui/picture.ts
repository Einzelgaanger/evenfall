// The picture to share: the sky, the year, the number of evenings, the app's name.
// It never takes a line, a title, a person's name or a thing's name. Those stay off it whatever is in the data.
import { Platform, Share } from 'react-native';
import { APP, raysFor, sky, TONES, WRAP_COPY, type Day, type DateKey } from '@app/core';
import { LOOKS, SANS, SERIF } from './theme';

const RAY = { up2: '#ff8d69', up1: '#c9785e', zero: '#7fa3a2', down1: '#4c8fc0', down2: '#6db7e8' };
const W = 1080, H = 1350;

export function pictureBits(days: Day[], year: number, today: DateKey) {
  const feel = new Map(days.filter((d) => d.closed && d.date.startsWith(String(year))).map((d) => [d.date, d.feel as number | null]));
  return { k: sky(raysFor(feel, `${year}-01-01`, `${year}-12-31`, today), 1000), n: feel.size, year, name: APP.name };
}

export async function sharePicture(days: Day[], year: number, today: DateKey) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const { k, n } = pictureBits(days, year, today);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); if (!g) return;
  const bg = g.createLinearGradient(0, 0, 0, H * 0.7); bg.addColorStop(0, LOOKS.dusk.sky1); bg.addColorStop(1, LOOKS.dusk.sky2);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const hy = 860; g.fillStyle = LOOKS.day.sky2; g.fillRect(0, hy, W, 490);
  g.save(); g.translate(40, hy - k.cy);
  for (const t of TONES) { if (!k.paths[t]) continue; g.strokeStyle = RAY[t]; g.lineWidth = k.thick; g.stroke(new Path2D(k.paths[t])); }
  g.restore();
  g.textAlign = 'center'; g.fillStyle = LOOKS.dusk.ink; g.font = `600 150px ${SANS[600]}, system-ui`; g.fillText(String(year), W / 2, 790);
  g.fillStyle = LOOKS.day.ink; g.font = `500 62px ${SERIF[500]}, Georgia, serif`; g.fillText(`${n.toLocaleString('en-GB')} ${WRAP_COPY.evenings}`, W / 2, 1050);
  g.font = `500 32px ${SANS[500]}, system-ui`; g.fillText(WRAP_COPY.caption, W / 2, 1115); g.fillText(APP.name, W / 2, 1280);
  const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = `${APP.name}-${year}.png`; a.click();
}

export async function sharePng(base64: string, year: number) {
  await Share.share({ url: `data:image/png;base64,${base64}`, title: `${APP.name}-${year}` });
}
