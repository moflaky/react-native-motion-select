import { avoidKeyboard, getMenuPosition, type Rect } from '../getMenuPosition';

// The usable area runs from y = 50 to y = 770.
const defaults = {
  container: { width: 400, height: 800 },
  contentHeight: 200,
  maxHeight: 300,
  gap: 0,
  insets: { top: 50, bottom: 30 },
};

const triggerAt = (overrides: Partial<Rect> = {}): Rect => ({
  x: 100,
  y: 200,
  width: 200,
  height: 40,
  ...overrides,
});

const place = (
  overrides: Partial<Parameters<typeof getMenuPosition>[0]> = {}
) => getMenuPosition({ ...defaults, trigger: triggerAt(), ...overrides });

describe('getMenuPosition', () => {
  it('opens below, touching the trigger and matching its width', () => {
    expect(place()).toEqual({
      left: 100,
      top: 240,
      width: 200,
      height: 200,
      opensUpward: false,
    });
  });

  it('leaves the gap on either side of the trigger', () => {
    expect(place({ gap: 6 })).toMatchObject({ top: 246, height: 200 });
    expect(place({ gap: 6, trigger: triggerAt({ y: 600 }) })).toMatchObject({
      top: 394,
      height: 200,
    });
  });

  it('counts the gap as room it cannot use', () => {
    // Fits exactly without a gap, as tested below.
    expect(place({ gap: 6, trigger: triggerAt({ y: 530 }) })).toMatchObject({
      opensUpward: true,
    });
  });

  it('caps the height at maxHeight', () => {
    expect(place({ contentHeight: 900 })).toMatchObject({ height: 300 });
  });

  it('opens below when the list fits exactly, even with more room above', () => {
    expect(place({ trigger: triggerAt({ y: 530 }) })).toMatchObject({
      top: 570,
      height: 200,
      opensUpward: false,
    });
  });

  it('opens upward when there is more room above', () => {
    expect(place({ trigger: triggerAt({ y: 600 }) })).toMatchObject({
      top: 400,
      height: 200,
      opensUpward: true,
    });
  });

  it('opens below when both sides have the same room', () => {
    const trigger = triggerAt({ y: 390 });
    expect(
      place({ trigger, contentHeight: 500, maxHeight: 500 })
    ).toMatchObject({ top: 430, height: 340, opensUpward: false });
  });

  it('flips upward when a bottom inset takes away the room below', () => {
    const insets = { top: 50, bottom: 400 };
    expect(place({ trigger: triggerAt({ y: 300 }), insets })).toMatchObject({
      top: 100,
      opensUpward: true,
    });
  });

  it('shrinks to the room below', () => {
    const trigger = triggerAt({ y: 100 });
    expect(
      place({ trigger, contentHeight: 900, maxHeight: 900 })
    ).toMatchObject({ top: 140, height: 630, opensUpward: false });
  });

  it('shrinks to the room above and stops at the top inset', () => {
    const trigger = triggerAt({ y: 700 });
    expect(
      place({ trigger, contentHeight: 900, maxHeight: 900 })
    ).toMatchObject({ top: 50, height: 650, opensUpward: true });
  });

  it('shifts right to stay inside the left edge', () => {
    expect(place({ trigger: triggerAt({ x: -30 }) })).toMatchObject({
      left: 0,
      width: 200,
    });
  });

  it('shifts left to stay inside the right edge', () => {
    expect(place({ trigger: triggerAt({ x: 300 }) })).toMatchObject({
      left: 200,
      width: 200,
    });
  });

  it('shrinks to the container width when the trigger is wider', () => {
    expect(place({ trigger: triggerAt({ width: 500 }) })).toMatchObject({
      left: 0,
      width: 400,
    });
  });

  it('starts at the top inset when the trigger is off screen above', () => {
    expect(place({ trigger: triggerAt({ y: -300 }) })).toMatchObject({
      top: 50,
      height: 200,
      opensUpward: false,
    });
  });

  it('ends at the bottom inset when the trigger is off screen below', () => {
    expect(place({ trigger: triggerAt({ y: 1000 }) })).toMatchObject({
      top: 570,
      height: 200,
      opensUpward: true,
    });
  });

  it('starts at the top inset when the trigger is partly above it', () => {
    expect(place({ trigger: triggerAt({ y: 30 }) })).toMatchObject({
      top: 70,
      opensUpward: false,
    });
    expect(place({ trigger: triggerAt({ y: 0 }) })).toMatchObject({ top: 50 });
  });

  it('ends at the bottom inset when the trigger is partly below it', () => {
    expect(place({ trigger: triggerAt({ y: 780 }) })).toMatchObject({
      top: 570,
      opensUpward: true,
    });
  });
});

describe('avoidKeyboard', () => {
  const avoid = (top: number, height: number, visibleBottom: number) =>
    avoidKeyboard({
      position: { left: 0, width: 200, opensUpward: false, top, height },
      container: defaults.container,
      insets: defaults.insets,
      visibleBottom,
    });

  it('leaves the list alone without a keyboard, even at the very bottom', () => {
    expect(avoid(500, 300, 800)).toEqual({ height: 300, shift: 0 });
  });

  it('leaves a list alone that is already clear of the keyboard', () => {
    expect(avoid(100, 300, 500)).toEqual({ height: 300, shift: 0 });
  });

  it('moves the list up until it clears the keyboard', () => {
    // From 400-700 to 192-492, 8 above the keyboard.
    expect(avoid(400, 300, 500)).toEqual({ height: 300, shift: -208 });
  });

  it('also shrinks the list when there is too little room', () => {
    // From the top inset at 50 to 8 above the keyboard.
    expect(avoid(400, 300, 300)).toEqual({ height: 242, shift: -350 });
  });
});
