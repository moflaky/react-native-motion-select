import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

import type { MotionSelectProps, Theme } from './types';

type Colors = Omit<Theme, 'accent' | 'radius' | 'fontFamily'>;

const LIGHT: Colors = {
  background: '#ffffff',
  text: '#17171a',
  mutedText: '#66666f',
  border: '#e3e3e8',
  highlight: '#f3f3f5',
};

const DARK: Colors = {
  background: '#1a1a1d',
  text: '#f4f4f5',
  mutedText: '#a0a0aa',
  border: '#303036',
  highlight: '#29292e',
};

export function useTheme({
  colorScheme = 'auto',
  theme,
}: Pick<MotionSelectProps<string>, 'colorScheme' | 'theme'>): Theme {
  const phoneScheme = usePhoneScheme();
  const scheme = colorScheme === 'auto' ? phoneScheme : colorScheme;
  const colors = { ...(scheme === 'dark' ? DARK : LIGHT), ...theme };

  return { accent: colors.text, radius: 12, ...colors };
}

/**
 * Like useColorScheme, but light on a web page drawn by a server, which can't
 * know. React then corrects it in the browser, instead of keeping light colors.
 */
function usePhoneScheme() {
  return useSyncExternalStore(
    subscribe,
    () => Appearance.getColorScheme(),
    () => 'light'
  );
}

function subscribe(onChange: () => void) {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
}
