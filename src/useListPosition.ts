import { useEffect, useState } from 'react';
import { Animated, Platform } from 'react-native';

import {
  avoidKeyboard,
  getMenuPosition,
  type MenuPositionOptions,
  type Rect,
} from './getMenuPosition';
import { useKeyboardTop } from './useKeyboardTop';

type Settings = MenuPositionOptions & {
  container: Rect;
  /** How tall the modal is now. Android shrinks it to fit a keyboard. */
  currentHeight: number;
};

/** Where the list goes, and how far it moves to stay clear of the keyboard. */
export function useListPosition({ currentHeight, ...options }: Settings) {
  const { container, insets } = options;
  const position = getMenuPosition(options);
  // iOS draws the keyboard over the modal, and leaves its height alone.
  const keyboardTop = useKeyboardTop() ?? Infinity;
  const { height, shift } = avoidKeyboard({
    position,
    container,
    visibleBottom: Math.min(currentHeight, keyboardTop - container.y),
    insets,
  });
  const [translateY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: shift,
      // About as long as the keyboard takes.
      duration: 250,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [translateY, shift]);

  return { ...position, height, translateY };
}
