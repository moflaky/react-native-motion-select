import type { Insets } from './types';

export type Rect = { x: number; y: number; width: number; height: number };

export type MenuPosition = {
  left: number;
  top: number;
  width: number;
  height: number;
  opensUpward: boolean;
};

export type MenuPositionOptions = {
  trigger: Rect;
  container: { width: number; height: number };
  contentHeight: number;
  maxHeight: number;
  /** Space between the trigger and the list. */
  gap: number;
  insets: Insets;
};

// Between the list and a keyboard under it.
const KEYBOARD_GAP = 8;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function getMenuPosition({
  trigger,
  container,
  contentHeight,
  maxHeight,
  gap,
  insets,
}: MenuPositionOptions): MenuPosition {
  const usableTop = insets.top;
  const usableBottom = container.height - insets.bottom;
  // Clamping keeps the list on screen when the trigger has scrolled away.
  const aboveEdge = clamp(trigger.y - gap, usableTop, usableBottom);
  const belowEdge = clamp(
    trigger.y + trigger.height + gap,
    usableTop,
    usableBottom
  );
  const roomAbove = aboveEdge - usableTop;
  const roomBelow = usableBottom - belowEdge;

  const wantedHeight = Math.min(contentHeight, maxHeight);
  const opensUpward = wantedHeight > roomBelow && roomAbove > roomBelow;
  const height = Math.min(wantedHeight, opensUpward ? roomAbove : roomBelow);
  const width = Math.min(trigger.width, container.width);

  return {
    left: clamp(trigger.x, 0, container.width - width),
    top: opensUpward ? aboveEdge - height : belowEdge,
    width,
    height,
    opensUpward,
  };
}

type KeyboardOptions = Pick<MenuPositionOptions, 'container' | 'insets'> & {
  position: MenuPosition;
  /** How far down the container can be seen. */
  visibleBottom: number;
};

/** Moves the list up to clear a keyboard, and shrinks it if that is not enough. */
export function avoidKeyboard({
  position: { top, height },
  container,
  visibleBottom,
  insets,
}: KeyboardOptions) {
  // Two ways of measuring the same height can differ by a rounding error.
  if (visibleBottom > container.height - 1) return { height, shift: 0 };

  const bottom = visibleBottom - KEYBOARD_GAP;
  const fitted = clamp(bottom - insets.top, 0, height);
  return { height: fitted, shift: Math.min(bottom - (top + fitted), 0) };
}
