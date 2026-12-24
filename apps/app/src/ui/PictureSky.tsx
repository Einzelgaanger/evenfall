// Native copy of the share picture, drawn off-screen so Svg can turn it into a PNG. Same rule: no words they wrote, no names.
import { forwardRef } from 'react';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText, type Svg as SvgEl } from 'react-native-svg';
import { APP, TONES, WRAP_COPY, type Day, type DateKey } from '@app/core';
import { pictureBits } from './picture';
import { LOOKS, SANS, SERIF } from './theme';

const RAY = { up2: '#ff8d69', up1: '#c9785e', zero: '#7fa3a2', down1: '#4c8fc0', down2: '#6db7e8' };

export const PictureSky = forwardRef<SvgEl, { days: Day[]; year: number; today: DateKey }>(function PictureSky({ days, year, today }, ref) {
  const { k, n } = pictureBits(days, year, today);
  return (
    <Svg ref={ref} width={1080} height={1350}>
      <Defs><LinearGradient id="skybg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={LOOKS.dusk.sky1} /><Stop offset="1" stopColor={LOOKS.dusk.sky2} /></LinearGradient></Defs>
      <Rect width={1080} height={1350} fill="url(#skybg)" />
      <Rect y={860} width={1080} height={490} fill={LOOKS.day.sky2} />
      <G transform={`translate(40, ${860 - k.cy})`}>{TONES.map((t) => (k.paths[t] ? <Path key={t} d={k.paths[t]} stroke={RAY[t]} strokeWidth={k.thick} fill="none" /> : null))}</G>
      <SvgText x={540} y={790} fill={LOOKS.dusk.ink} fontSize={150} fontFamily={SANS[600]} fontWeight="600" textAnchor="middle">{String(year)}</SvgText>
      <SvgText x={540} y={1050} fill={LOOKS.day.ink} fontSize={62} fontFamily={SERIF[500]} textAnchor="middle">{`${n.toLocaleString('en-GB')} ${WRAP_COPY.evenings}`}</SvgText>
      <SvgText x={540} y={1115} fill={LOOKS.day.ink} fontSize={32} fontFamily={SANS[500]} textAnchor="middle">{WRAP_COPY.caption}</SvgText>
      <SvgText x={540} y={1280} fill={LOOKS.day.ink} fontSize={32} fontFamily={SANS[500]} textAnchor="middle">{APP.name}</SvgText>
    </Svg>
  );
});
