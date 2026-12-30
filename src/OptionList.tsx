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
import type { Insets, MotionSelectProps } from './types';
import type { useMenuAnimation } from './useMenuAnimation';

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
  insets: Insets;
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
  insets,
  menuStyle,
  renderOption,
  onSelect,
}: OptionListProps<T>) {
  const contentHeight = options.length * rowHeight;
  const { left, top, width, height, opensUpward } = getMenuPosition({
    trigger,
    container,
    contentHeight,
    maxHeight,
    insets,
  });
  const animated = getStyles(height, opensUpward);
  // The border takes a little of the height, so a list that fits would still
  // scroll by a hair if it were allowed to.
  const scrollable = contentHeight > height;
  const selectedIndex = options.findIndex((option) => option.value === value);
  const focusIndex = Math.max(selectedIndex, 0);
  // Starting any further down would leave blank rows below the last option.
  const lastStart = (contentHeight - height) / rowHeight;
  const { borderRadius } = { ...styles.menu, ...StyleSheet.flatten(menuStyle) };
  // Right-to-left layouts swap left and right in styles, but not in measurements.
  const swapped = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
  const side = swapped ? { right: left } : { left };

  return (
    <Animated.View
      style={[styles.window, side, { top, width, height }, animated.window]}
    >
      <Animated.View style={[styles.menu, menuStyle, animated.content]}>
        <FlatList
          style={{ borderRadius }}
          data={options}
          keyExtractor={(option) => String(option.value)}
          getItemLayout={(_, index) => ({
            length: rowHeight,
            offset: rowHeight * index,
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
  // No overflow: 'hidden' here, as that would hide a shadow from menuStyle.
  menu: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
});
