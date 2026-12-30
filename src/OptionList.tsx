import { useEffect, useState, type RefObject } from 'react';
import {
  Animated,
  FlatList,
  I18nManager,
  Platform,
  StyleSheet,
  Text,
  type HostInstance,
} from 'react-native';

import { avoidKeyboard, getMenuPosition, type Rect } from './getMenuPosition';
import { OptionRow } from './OptionRow';
import { SearchField } from './SearchField';
import type { Insets, MotionSelectProps, Option, Theme } from './types';
import { useKeyboardTop } from './useKeyboardTop';
import type { useMenuAnimation } from './useMenuAnimation';

const BORDER = 1;
const PADDING = 5;

export type OptionListProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'options' | 'value' | 'renderOption' | 'menuStyle'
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
  emptyText,
  filter,
  menuStyle,
  renderOption,
  onSelect,
}: OptionListProps<T>) {
  const [query, setQuery] = useState('');
  const shown = query ? options.filter((each) => filter(each, query)) : options;

  // An empty list still has room for its message.
  const heightOf = (count: number) =>
    Math.max(count, 1) * rowHeight + 2 * PADDING;
  const frame = 2 * BORDER + searchHeight;
  const position = getMenuPosition({
    trigger,
    container,
    // Of all options, so that the list keeps its size during a search.
    contentHeight: heightOf(options.length) + frame,
    maxHeight,
    gap,
    insets,
  });
  const { left, top, width, opensUpward } = position;
  // iOS draws the keyboard over the modal, and leaves its height alone.
  const keyboardTop = useKeyboardTop() ?? Infinity;
  const { height, shift } = avoidKeyboard({
    position,
    container,
    visibleBottom: Math.min(currentHeight, keyboardTop - container.y),
    insets,
  });
  const translateY = useAnimatedShift(shift);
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
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              height={searchHeight}
              theme={theme}
            />
          )}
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
            ListEmptyComponent={
              <Text
                style={[
                  styles.empty,
                  { color: theme.mutedText, fontFamily: theme.fontFamily },
                ]}
                accessibilityLiveRegion="polite"
              >
                {emptyText}
              </Text>
            }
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
    </Animated.View>
  );
}

function useAnimatedShift(shift: number) {
  const [translateY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: shift,
      // About as long as the keyboard takes.
      duration: 250,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [translateY, shift]);

  return translateY;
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
  empty: { padding: 14, fontSize: 16, textAlign: 'center' },
});
