import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

import type { MenuAnimation } from './types';

const SLIDE_DISTANCE = 8;
// How far the list's shadow reaches.
const SHADOW_ROOM = 48;
const POP_SCALE = 0.94;
const EASE_OUT = Easing.out(Easing.ease);
const BOUNCE = Easing.out(Easing.back(1.7));

type Settings = {
  animation?: MenuAnimation;
  duration?: number;
  easing?: (value: number) => number;
};

export function useMenuAnimation({
  animation = 'pop',
  duration = 200,
  easing,
}: Settings) {
  const [progress] = useState(() => new Animated.Value(0));
  const reduceMotion = useReduceMotion();
  const kind = reduceMotion ? 'fade' : animation;

  // Kept in a ref so that `animate` never changes: a parent passing a new
  // easing function on each render must not restart a running animation.
  const timing = useRef({ duration, easing, kind });
  useLayoutEffect(() => {
    timing.current = { duration, easing, kind };
  });

  // Starting an animation stops the previous one and carries on from its value.
  const animate = useCallback(
    (toValue: 0 | 1, onFinished: () => void) => {
      const now = timing.current;
      const bounces = now.kind === 'pop' && toValue === 1;
      Animated.timing(progress, {
        toValue,
        duration: now.duration,
        easing: now.easing ?? (bounces ? BOUNCE : EASE_OUT),
        // The web has no native driver, and warns when asked for one.
        useNativeDriver: Platform.OS !== 'web',
      }).start(({ finished }) => {
        if (finished) onFinished();
      });
    },
    [progress]
  );

  /** Styles for a window and the content inside it. */
  function getStyles(height: number, opensUpward: boolean) {
    const move = (from: number, to: number) => ({
      translateY: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [from, to],
      }),
    });

    switch (kind) {
      case 'pop': {
        const scale = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [POP_SCALE, 1],
        });
        return {
          window: {
            opacity: progress,
            transform: [{ scale }],
            // Grows out of the edge nearest the trigger.
            transformOrigin: opensUpward ? 'bottom' : 'top',
          },
          content: {},
        };
      }
      case 'unfold': {
        // The clipping window slides out from the trigger while its content
        // moves the opposite way, so the list itself appears to stand still.
        const distance = height + 2 * SHADOW_ROOM;
        const hidden = opensUpward ? distance : -distance;
        return {
          window: {
            overflow: 'hidden' as const,
            // Larger than the list, to leave its shadow whole.
            margin: -SHADOW_ROOM,
            padding: SHADOW_ROOM,
            transform: [move(hidden, 0)],
          },
          content: { transform: [move(-hidden, 0)] },
        };
      }
      case 'slide': {
        const from = opensUpward ? SLIDE_DISTANCE : -SLIDE_DISTANCE;
        return {
          window: { opacity: progress, transform: [move(from, 0)] },
          content: {},
        };
      }
      case 'fade':
        return { window: { opacity: progress }, content: {} };
    }
  }

  return { progress, animate, getStyles };
}

function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => subscription.remove();
  }, []);

  return reduceMotion;
}
