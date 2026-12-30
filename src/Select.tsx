import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useWindowDimensions, type HostInstance } from 'react-native';

import { matchesQuery } from './matchesQuery';
import { Menu } from './Menu';
import { Trigger } from './Trigger';
import type { CommonProps, MotionMultiSelectProps, Option } from './types';
import { useMenuAnimation } from './useMenuAnimation';
import { useMenuPhase } from './useMenuPhase';
import { useTheme } from './useTheme';

const NO_INSETS = { top: 0, bottom: 0 };
const SEARCH_HEIGHT = 46;

type SelectProps<T extends string | number> = CommonProps<T> &
  Pick<MotionMultiSelectProps<T>, 'renderTrigger'> & {
    values: T[];
    /** Whether the list stays open for more. */
    isMulti: boolean;
    /** An option was pressed. With a single choice, the list has closed by then. */
    onPick: (value: T) => void;
  };

/** What MotionSelect and MotionMultiSelect have in common, which is nearly all. */
export function Select<T extends string | number>({
  options,
  values,
  isMulti,
  onPick,
  searchable = false,
  searchPlaceholder = 'Search',
  filter = matchesQuery,
  onSearch,
  loading = false,
  emptyText = 'No results',
  onClear,
  clearLabel = 'Clear',
  onOpenChange,
  ref,
  accessibilityLabel,
  placeholder = 'Select…',
  disabled = false,
  animation,
  duration,
  easing,
  optionHeight = options.some((option) => option.description) ? 60 : 48,
  maxHeight = 320,
  gap = 6,
  insets = NO_INSETS,
  colorScheme,
  theme: themeChanges,
  renderTrigger,
  renderOption,
  style,
  menuStyle,
  testID,
}: SelectProps<T>) {
  const triggerRef = useRef<HostInstance>(null);
  const theme = useTheme({ colorScheme, theme: themeChanges });
  const findOption = useOptionLookup(options, onSearch !== undefined);
  const { fontScale } = useWindowDimensions();
  // Rows grow with large text, but never shrink below the given height.
  const scale = Math.max(fontScale, 1);
  const menuAnimation = useMenuAnimation({ animation, duration, easing });
  const { progress } = menuAnimation;
  const { phase, open, close, hide, finish } = useMenuPhase<T>({
    triggerRef,
    progress,
    onChosen: onPick,
    onOpenChange,
  });

  useImperativeHandle(ref, () => ({
    open: () => {
      if (!disabled) open();
    },
    close: () => close(),
  }));

  return (
    <>
      <Trigger
        ref={triggerRef}
        selected={values
          .map(findOption)
          .filter((option) => option !== undefined)}
        placeholder={placeholder}
        disabled={disabled}
        isOpen={phase !== 'closed'}
        theme={theme}
        progress={progress}
        onPress={open}
        onClear={onClear}
        clearLabel={clearLabel}
        accessibilityLabel={accessibilityLabel}
        renderTrigger={renderTrigger}
        style={style}
        testID={testID}
      />
      <Menu
        phase={phase}
        triggerRef={triggerRef}
        menuAnimation={menuAnimation}
        label={accessibilityLabel}
        options={options}
        values={values}
        isMulti={isMulti}
        rowHeight={optionHeight * scale}
        searchHeight={searchable || onSearch ? SEARCH_HEIGHT * scale : 0}
        searchPlaceholder={searchPlaceholder}
        filter={filter}
        onSearch={onSearch}
        loading={loading}
        emptyText={emptyText}
        maxHeight={maxHeight}
        gap={gap}
        insets={insets}
        theme={theme}
        menuStyle={menuStyle}
        renderOption={renderOption}
        onClose={() => close()}
        onSelect={(value) => {
          if (!isMulti) close({ value });
          // Not while the list is animating away.
          else if (phase === 'open') onPick(value);
        }}
        onClosed={hide}
        onGone={finish}
      />
    </>
  );
}

/** Finds an option by its value, even after a search has taken it out of the list. */
function useOptionLookup<T extends string | number>(
  options: Option<T>[],
  remembers: boolean
) {
  const [seen] = useState(() => new Map<T, Option<T>>());

  useEffect(() => {
    if (remembers) options.forEach((option) => seen.set(option.value, option));
  }, [options, remembers, seen]);

  return (value: T) =>
    options.find((option) => option.value === value) ?? seen.get(value);
}
