// The two looks. Dusk looks back, daylight looks ahead. Today is daylight until the evening opens.
import { createContext, useContext } from 'react';

const feel = {
  dusk: { up2: '#ee744b', up1: '#b4674f', zero: '#5c8384', down1: '#417fae', down2: '#4aa0dd' },
  day: { up2: '#c43a13', up1: '#dd8465', zero: '#8ba3a1', down1: '#6a9fc2', down2: '#1f6f9f' },
};
export const LOOKS = {
  dusk: { dark: true, bg: '#0d3236', band: '#12413f', field: '#164a4f', ink: '#f4f9f7', soft: '#b5d0cd', line: '#285a5f', edge: '#6fa5a2', accent: '#ff8d69', btn: '#ff8d69', btnInk: '#2a0d03', fill: '#ee744b', track: '#1f5257', sky1: '#0a2a2e', sky2: '#185056', sun: '#ff8d69', feel: feel.dusk },
  day: { dark: false, bg: '#ffffff', band: '#ffc7b0', field: '#f2f5f4', ink: '#0d3236', soft: '#47676a', line: '#d5dfdd', edge: '#6b8886', accent: '#c43a13', btn: '#0d3236', btnInk: '#ffffff', fill: '#0d3236', track: '#e1e9e7', sky1: '#ffece4', sky2: '#ffc7b0', sun: '#e2572e', feel: feel.day },
};
export const BAR = '#092629';
export const WRAP = {
  night: { bg: BAR, ink: '#f4f9f7', soft: '#b5d0cd', line: '#285a5f', fill: '#ee744b', track: '#174448', btn: '#f4f9f7', btnInk: BAR },
  dusk: { bg: '#0d3236', ink: '#f4f9f7', soft: '#b5d0cd', line: '#285a5f', fill: '#ee744b', track: '#1f5257', btn: '#f4f9f7', btnInk: '#0d3236' },
  dawn: { bg: '#ffc7b0', ink: '#0d3236', soft: '#38575a', line: '#d98f74', fill: '#8f2305', track: '#f5ad92', btn: '#0d3236', btnInk: '#ffc7b0' },
  day: { bg: '#ffffff', ink: '#0d3236', soft: '#47676a', line: '#d5dfdd', fill: '#0d3236', track: '#e1e9e7', btn: '#0d3236', btnInk: '#ffffff' },
  ember: { bg: '#ff8d69', ink: '#2a0d03', soft: '#5a2412', line: '#d96a46', fill: '#2a0d03', track: '#f0764f', btn: '#2a0d03', btnInk: '#ff8d69' },
} as const;
export type WrapTone = keyof typeof WRAP;
export type LookName = keyof typeof LOOKS;
export type Look = (typeof LOOKS)[LookName];
export const LookContext = createContext<LookName>('dusk');
export const useLook = () => LOOKS[useContext(LookContext)];

export const SERIF = { 400: 'Literata_400Regular', 500: 'Literata_500Medium' } as const;
export const SANS = { 400: 'HankenGrotesk_400Regular', 500: 'HankenGrotesk_500Medium', 600: 'HankenGrotesk_600SemiBold' } as const;
export const PAD = 20;
export const WIDE = 900; // from here up the tabs move to the left
export const DESK = 1080;
