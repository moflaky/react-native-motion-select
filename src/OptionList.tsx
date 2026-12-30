import { useState } from 'react';
import { Animated, I18nManager, StyleSheet, View } from 'react-native';

import { EmptyList } from './EmptyList';
import type { Rect } from './getMenuPosition';
import { OptionRows, PADDING, type OptionRowsProps } from './OptionRows';
import { SearchField } from './SearchField';
import type { CommonProps, Insets } from './types';
import { useListPosition } from './useListPosition';
import type { useMenuAnimation } from './useMenuAnimation';
import { useSearch } from './useSearch';
import { useWebList } from './useWebList';

const BORDER = 1;

export type OptionListProps<T extends string | number> = Pick<
  OptionRowsProps<T>,
  | 'options'
  | 'values'
  | 'isMulti'
  | 'rowHeight'
  | 'focusRef'
  | 'theme'
  | 'renderOption'
  | 'onSelect'
> &
  Pick<CommonProps<T>, 'onSearch' | 'menuStyle'> &
  Required<
    Pick<
      CommonProps<T>,
      | 'searchPlaceholder'
      | 'loading'
      | 'emptyText'
      | 'filter'
      | 'maxHeight'
      | 'gap'
    >
  > & {
    /** Where the trigger is, measured from the corner of the container. */
    trigger: Rect;
    /** Where the modal was when it opened. */
    container: Rect;
    /** How tall the modal is now. Android shrinks it to fit a keyboard. */
    currentHeight: number;
    /** What screen readers call the select. */
    label: string;
    onClose: () => void;
    getStyles: ReturnType<typeof useMenuAnimation>['getStyles'];
    insets: Insets;
    /** Zero without a search field. */
    searchHeight: number;
  };

export function OptionList<T extends string | number>({
  trigger,
  container,
  currentHeight,
  getStyles,
  label,
  options,
  values,
  isMulti,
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
  focusRef,
  renderOption,
  onSelect,
  onClose,
}: OptionListProps<T>) {
  const { query, search, shown } = useSearch({ options, filter, onSearch });
  const hasSearch = searchHeight > 0;
  const web = useWebList({
    options: shown,
    values,
    isMulti,
    label,
    hasSearch,
    query,
    loading,
    onSelect,
    onClose,
  });
  // The number of options may still change, so start at full height and stay there.
  const [isFullHeight] = useState(loading || onSearch !== undefined);

  // Of all options, so that the list keeps its size during a search. An empty
  // list still has room for its message.
  const rowsHeight = Math.max(options.length, 1) * rowHeight + 2 * PADDING;
  const frame = 2 * BORDER + searchHeight;
  const place = useListPosition({
    trigger,
    container,
    currentHeight,
    contentHeight: isFullHeight ? maxHeight : rowsHeight + frame,
    maxHeight,
    gap,
    insets,
  });
  const { left, top, width, height, opensUpward, translateY } = place;
  const animated = getStyles(height, opensUpward);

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
        hasSearch && { transform: [{ translateY }] },
      ]}
    >
      <Animated.View style={[styles.window, animated.window]}>
        <Animated.View
          style={[styles.menu, colors, menuStyle, animated.content]}
        >
          {hasSearch && (
            <SearchField
              focusRef={web.focuses === 'search' ? focusRef : undefined}
              webProps={web.searchProps}
              value={query}
              onChangeText={search}
              placeholder={searchPlaceholder}
              loading={loading && shown.length > 0}
              height={searchHeight}
              theme={theme}
            />
          )}
          <View
            ref={web.focuses === 'list' ? focusRef : undefined}
            {...web.listProps}
            style={styles.list}
          >
            {shown.length > 0 ? (
              <OptionRows
                // New rows for each search, which start at the top.
                key={query}
                startsAtTop={query !== ''}
                options={shown}
                values={values}
                isMulti={isMulti}
                activeIndex={web.activeIndex}
                rowId={web.rowId}
                focusRef={focusRef}
                renderOption={renderOption}
                onSelect={onSelect}
                rowHeight={rowHeight}
                // A thicker border from menuStyle is not counted, as it would let a
                // list that fits scroll by a hair.
                visibleHeight={height - frame}
                borderRadius={borderRadius}
                theme={theme}
              />
            ) : (
              <EmptyList loading={loading} text={emptyText} theme={theme} />
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // box-none: the window covers the trigger while unfolding, but is empty there.
  place: { position: 'absolute', pointerEvents: 'box-none' },
  window: { flex: 1, pointerEvents: 'box-none' },
  // Rows show the focus themselves.
  list: { flex: 1, outlineWidth: 0, outlineStyle: 'solid' },
  // No overflow: 'hidden' here, as that would hide the shadow.
  menu: {
    flex: 1,
    borderWidth: BORDER,
    borderCurve: 'continuous',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)',
  },
});
