import { useWindowDimensions } from 'react-native';
import { PAD, WIDE } from './theme';

export const usePad = () => (useWindowDimensions().width >= WIDE ? 44 : PAD);
export const useWide = () => useWindowDimensions().width >= WIDE;
export const useDesk = () => useWindowDimensions().width >= 1080;
export const useInner = () => {
  const w = useWindowDimensions().width;
  if (w >= WIDE) return w - 214;
  return w >= 640 ? 640 : w; // a tablet held upright keeps the phone layout, held to 640
};
export const useHold = () => {
  const w = useWindowDimensions().width;
  return w >= 640 && w < WIDE;
};
