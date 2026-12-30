import { useState, type RefObject } from 'react';
import {
  FlatList,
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

  return (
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
      // Without this, the first tap would only hide the keyboard.
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => (
        <OptionRow
          ref={index === focusIndex ? focusRef : null}
          option={item}
          isSelected={isSelected(item)}
          isMulti={isMulti}
          height={rowHeight}
          theme={theme}
          onPress={() => onSelect(item.value)}
          renderOption={renderOption}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  rows: { padding: PADDING },
});
