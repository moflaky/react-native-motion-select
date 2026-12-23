import { useWindowDimensions } from 'react-native';

export const space = { xs: 4, s: 8, m: 16, l: 24 };

export const colors = { text: '#111', muted: '#555', border: '#ccc' };

// Stands in for a safe-area library, which the example does without.
export function useScreenPadding() {
  const { width, height } = useWindowDimensions();

  return width > height
    ? { top: space.m, bottom: space.m, horizontal: 64 }
    : { top: 60, bottom: 40, horizontal: space.l };
}
