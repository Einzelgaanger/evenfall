import { useWindowDimensions } from 'react-native';
import { PAD, WIDE } from './theme';

export const usePad = () => (useWindowDimensions().width >= WIDE ? 44 : PAD);
export const useWide = () => useWindowDimensions().width >= WIDE;
export const useDesk = () => useWindowDimensions().width >= 1080;
export const useInner = () => {
  const w = useWindowDimensions().width;
  return w >= WIDE ? w - 214 : w;
};
