import { useState, type RefObject } from 'react';
import {
  Animated,
  FlatList,
  I18nManager,
  StyleSheet,
  type HostInstance,
} from 'react-native';

import { EmptyList } from './EmptyList';
import type { Rect } from './getMenuPosition';
import { OptionRow } from './OptionRow';
import { SearchField } from './SearchField';
import type { Insets, MotionSelectProps, Option, Theme } from './types';
import { useListPosition } from './useListPosition';
import type { useMenuAnimation } from './useMenuAnimation';
import { useSearch } from './useSearch';

const BORDER = 1;
const PADDING = 5;

export type OptionListProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'options' | 'value' | 'onSearch' | 'renderOption' | 'menuStyle'
> & {
  /** Where the trigger is, measured from the corner of the container. */
  trigger: Rect;
  /** Where the modal was when it opened. */
  container: Rect;
  /** How tall the modal is now. Android shrinks it to fit a keyboard. */
  currentHeight: number;
  /** Gets the selected row, or the first. */
  focusRef: RefObject<HostInstance | null>;
  getStyles: ReturnType<typeof useMenuAnimation>['getStyles'];
  rowHeight: number;
  maxHeight: number;
  gap: number;
  insets: Insets;
  theme: Theme;
  /** Zero without a search field. */
  searchHeight: number;
  searchPlaceholder: string;
  loading: boolean;
  emptyText: string;
  filter: (option: Option<T>, query: string) => boolean;
  onSelect: (value: T) => void;
};

export function OptionList<T extends string | number>({
  trigger,
  container,
  currentHeight,
  focusRef,
  getStyles,
  options,
  value,
  rowHeight,
  maxHeight,
  gap,
  insets,
  theme,
  searchHeight,
  searchPlaceholder,
  loading,
  emptyText,
  filter,
  onSearch,
  menuStyle,
  renderOption,
  onSelect,
}: OptionListProps<T>) {
  const { query, search, shown } = useSearch({ options, filter, onSearch });
  // The number of options may still change, so start at full height and stay there.
  const [isFullHeight] = useState(loading || onSearch !== undefined);

  // An empty list still has room for its message.
  const heightOf = (count: number) =>
    Math.max(count, 1) * rowHeight + 2 * PADDING;
  const frame = 2 * BORDER + searchHeight;
  const place = useListPosition({
    trigger,
    container,
    currentHeight,
    // Of all options, so that the list keeps its size during a search.
    contentHeight: isFullHeight ? maxHeight : heightOf(options.length) + frame,
    maxHeight,
    gap,
    insets,
  });
  const { left, top, width, height, opensUpward, translateY } = place;
  const animated = getStyles(height, opensUpward);

  // A thicker border from menuStyle would let a list that fits scroll by a hair.
  const overflow = heightOf(shown.length) - (height - frame);
  const scrollable = overflow > 0;
  const selectedIndex = shown.findIndex((option) => option.value === value);
  const focusIndex = Math.max(selectedIndex, 0);
  // Starting any further down would leave blank rows below the last option.
  const lastStart = Math.max((overflow - PADDING) / rowHeight, 0);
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
      style={[
        styles.place,
        side,
        { top, width, height },
        searchHeight > 0 && { transform: [{ translateY }] },
      ]}
    >
      <Animated.View style={[styles.window, animated.window]}>
        <Animated.View
          style={[styles.menu, colors, menuStyle, animated.content]}
        >
          {searchHeight > 0 && (
            <SearchField
              value={query}
              onChangeText={search}
              placeholder={searchPlaceholder}
              loading={loading && shown.length > 0}
              height={searchHeight}
              theme={theme}
            />
          )}
          {shown.length > 0 ? (
            <FlatList
              // A new list for each search, which starts at the top.
              key={query}
              style={{ borderRadius }}
              contentContainerStyle={styles.rows}
              data={shown}
              keyExtractor={(option) => String(option.value)}
              getItemLayout={(_, index) => ({
                length: rowHeight,
                offset: PADDING + rowHeight * index,
                index,
              })}
              initialScrollIndex={query ? 0 : Math.min(focusIndex, lastStart)}
              scrollEnabled={scrollable}
              showsVerticalScrollIndicator={scrollable}
              // Without this, the first tap would only hide the keyboard.
              keyboardShouldPersistTaps="handled"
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
          ) : (
            <EmptyList loading={loading} text={emptyText} theme={theme} />
          )}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // box-none: the window covers the trigger while unfolding, but is empty there.
  place: { position: 'absolute', pointerEvents: 'box-none' },
  window: { flex: 1, pointerEvents: 'box-none' },
  // No overflow: 'hidden' here, as that would hide the shadow.
  menu: {
    flex: 1,
    borderWidth: BORDER,
    borderCurve: 'continuous',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)',
  },
  rows: { padding: PADDING },
});
