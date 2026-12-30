import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  type HostInstance,
  type ViewStyle,
} from 'react-native';

import { OptionRow } from './OptionRow';
import type { CommonProps, Option, Theme } from './types';

export const PADDING = 5;

export type OptionRowsProps<T extends string | number> = Pick<
  CommonProps<T>,
  'renderOption'
> & {
  options: Option<T>[];
  values: T[];
  isMulti: boolean;
  rowHeight: number;
  /** How much of the rows can be seen at once. */
  visibleHeight: number;
  borderRadius: ViewStyle['borderRadius'];
  /** Starts at the first option instead of the selected one. */
  startsAtTop: boolean;
  /** Gets the first selected row, or the first row. */
  focusRef: RefObject<HostInstance | null>;
  /** The row the keyboard is on, or -1. Only in a browser. */
  activeIndex: number;
  rowId?: (index: number) => string;
  theme: Theme;
  onSelect: (value: T) => void;
};

export function OptionRows<T extends string | number>({
  options,
  values,
  isMulti,
  rowHeight,
  visibleHeight,
  borderRadius,
  startsAtTop,
  focusRef,
  activeIndex,
  rowId,
  theme,
  renderOption,
  onSelect,
}: OptionRowsProps<T>) {
  const overflow = options.length * rowHeight + 2 * PADDING - visibleHeight;
  const scrollable = overflow > 0;
  const isSelected = (option: Option<T>) => values.includes(option.value);
  // State, so that selecting more options never scrolls the list.
  const [focusIndex] = useState(() => {
    return startsAtTop ? 0 : Math.max(options.findIndex(isSelected), 0);
  });
  // Starting any further down would leave blank rows below the last option.
  const lastStart = Math.max((overflow - PADDING) / rowHeight, 0);

  const listRef = useRef<FlatList<Option<T>>>(null);
  const start = Math.min(focusIndex, lastStart);
  const scrolled = useRef(start > 0 ? PADDING + start * rowHeight : 0);

  // On the web, the list itself only does this some frames later.
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    listRef.current?.scrollToOffset({
      offset: scrolled.current,
      animated: false,
    });
  }, []);

  // Scrolls just far enough to show the row the keyboard is on.
  useEffect(() => {
    if (activeIndex < 0) return;
    const top = activeIndex * rowHeight;
    const lowest = top + rowHeight + 2 * PADDING - visibleHeight;
    const offset = Math.min(Math.max(scrolled.current, lowest), top);
    if (offset === scrolled.current) return;
    scrolled.current = offset;
    listRef.current?.scrollToOffset({ offset, animated: false });
  }, [activeIndex, rowHeight, visibleHeight]);

  return (
    <FlatList
      ref={listRef}
      onScroll={
        Platform.OS === 'web'
          ? ({ nativeEvent }) => {
              scrolled.current = nativeEvent.contentOffset.y;
            }
          : undefined
      }
      style={[{ borderRadius }, Platform.OS === 'web' && thinScrollBar(theme)]}
      contentContainerStyle={styles.rows}
      data={options}
      keyExtractor={(option) => String(option.value)}
      getItemLayout={(_, index) => ({
        length: rowHeight,
        offset: PADDING + rowHeight * index,
        index,
      })}
      // Once the keyboard has moved, the list must forget where it started, or it
      // leaves the first rows blank after a jump to the top.
      initialScrollIndex={activeIndex < 0 ? start : 0}
      scrollEnabled={scrollable}
      showsVerticalScrollIndicator={scrollable}
      // Without this, the first tap would only hide the keyboard.
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => (
        <OptionRow
          ref={!rowId && index === focusIndex ? focusRef : null}
          option={item}
          isSelected={isSelected(item)}
          isMulti={isMulti}
          isActive={index === activeIndex}
          id={rowId?.(index)}
          height={rowHeight}
          theme={theme}
          onPress={() => onSelect(item.value)}
          renderOption={renderOption}
        />
      )}
    />
  );
}

/** React Native has no types for these, as they are only for a browser. */
function thinScrollBar({ mutedText }: Theme): object {
  return {
    scrollbarWidth: 'thin',
    scrollbarColor: `${String(mutedText)} transparent`,
  };
}

const styles = StyleSheet.create({
  rows: { padding: PADDING },
});
