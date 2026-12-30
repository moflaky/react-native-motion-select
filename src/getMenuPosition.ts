import type { Insets } from './types';

export type Rect = { x: number; y: number; width: number; height: number };

export type MenuPosition = {
  left: number;
  top: number;
  width: number;
  height: number;
  opensUpward: boolean;
};

type Options = {
  trigger: Rect;
  container: { width: number; height: number };
  contentHeight: number;
  maxHeight: number;
  /** Space between the trigger and the list. */
  gap: number;
  insets: Insets;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function getMenuPosition({
  trigger,
  container,
  contentHeight,
  maxHeight,
  gap,
  insets,
}: Options): MenuPosition {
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
