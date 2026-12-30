import type { RefObject } from 'react';
import {
  Animated,
  FlatList,
  I18nManager,
  StyleSheet,
  type HostInstance,
} from 'react-native';

import { getMenuPosition, type Rect } from './getMenuPosition';
import { OptionRow } from './OptionRow';
import type { Insets, MotionSelectProps, Theme } from './types';
import type { useMenuAnimation } from './useMenuAnimation';

const BORDER = 1;
const PADDING = 5;

export type OptionListProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'options' | 'value' | 'renderOption' | 'menuStyle'
> & {
  /** Where the trigger is, measured from the corner of the container. */
  trigger: Rect;
  container: { width: number; height: number };
  /** Gets the selected row, or the first. */
  focusRef: RefObject<HostInstance | null>;
  getStyles: ReturnType<typeof useMenuAnimation>['getStyles'];
  rowHeight: number;
  maxHeight: number;
  gap: number;
  insets: Insets;
  theme: Theme;
  onSelect: (value: T) => void;
};

export function OptionList<T extends string | number>({
  trigger,
  container,
  focusRef,
  getStyles,
  options,
  value,
  rowHeight,
  maxHeight,
  gap,
  insets,
  theme,
  menuStyle,
  renderOption,
  onSelect,
}: OptionListProps<T>) {
  const contentHeight = options.length * rowHeight + 2 * PADDING;
  const { left, top, width, height, opensUpward } = getMenuPosition({
    trigger,
    container,
    contentHeight: contentHeight + 2 * BORDER,
    maxHeight,
    gap,
    insets,
  });
  const animated = getStyles(height, opensUpward);
  // A thicker border from menuStyle would let a list that fits scroll by a hair.
  const roomInside = height - 2 * BORDER;
  const scrollable = contentHeight > roomInside;
  const selectedIndex = options.findIndex((option) => option.value === value);
  const focusIndex = Math.max(selectedIndex, 0);
  // Starting any further down would leave blank rows below the last option.
  const lastStart = Math.max(
    (contentHeight - roomInside - PADDING) / rowHeight,
    0
  );
  const colors = {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radius + 2,
  };
  const { borderRadius } = { ...colors, ...StyleSheet.flatten(menuStyle) };
  // Right-to-left layouts swap left and right in styles, but not in measurements.
  const swapped = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
  const side = swapped ? { right: left } : { left };

  return (
    <Animated.View
      style={[styles.window, side, { top, width, height }, animated.window]}
    >
      <Animated.View style={[styles.menu, colors, menuStyle, animated.content]}>
        <FlatList
          style={{ borderRadius }}
          contentContainerStyle={styles.rows}
          data={options}
          keyExtractor={(option) => String(option.value)}
          getItemLayout={(_, index) => ({
            length: rowHeight,
            offset: PADDING + rowHeight * index,
            index,
          })}
          initialScrollIndex={Math.min(focusIndex, lastStart)}
          scrollEnabled={scrollable}
          showsVerticalScrollIndicator={scrollable}
          renderItem={({ item, index }) => (
            <OptionRow
              ref={index === focusIndex ? focusRef : null}
              option={item}
              isSelected={index === selectedIndex}
              height={rowHeight}
              theme={theme}
              onPress={() => onSelect(item.value)}
              renderOption={renderOption}
            />
          )}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // box-none: the window covers the trigger while unfolding, but is empty there.
  window: { position: 'absolute', pointerEvents: 'box-none' },
  // No overflow: 'hidden' here, as that would hide the shadow.
  menu: {
    flex: 1,
    borderWidth: BORDER,
    borderCurve: 'continuous',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)',
  },
  rows: { padding: PADDING },
});
