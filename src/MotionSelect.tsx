import { useImperativeHandle, useRef } from 'react';
import { useWindowDimensions, type HostInstance } from 'react-native';

import { matchesQuery } from './matchesQuery';
import { Menu } from './Menu';
import { Trigger } from './Trigger';
import type { MotionSelectProps } from './types';
import { useMenuAnimation } from './useMenuAnimation';
import { useMenuPhase } from './useMenuPhase';
import { useTheme } from './useTheme';

const NO_INSETS = { top: 0, bottom: 0 };
const SEARCH_HEIGHT = 46;

export function MotionSelect<T extends string | number>({
  options,
  value,
  onChange,
  searchable = false,
  searchPlaceholder = 'Search',
  filter = matchesQuery,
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
}: MotionSelectProps<T>) {
  const triggerRef = useRef<HostInstance>(null);
  const theme = useTheme({ colorScheme, theme: themeChanges });
  const { fontScale } = useWindowDimensions();
  // Rows grow with large text, but never shrink below the given height.
  const scale = Math.max(fontScale, 1);
  const menuAnimation = useMenuAnimation({ animation, duration, easing });
  const { progress } = menuAnimation;
  const { phase, open, close, hide, finish } = useMenuPhase<T>({
    triggerRef,
    progress,
    onChosen: (chosen) => {
      if (chosen !== value) onChange(chosen);
    },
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
        selected={options.find((option) => option.value === value) ?? null}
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
        options={options}
        value={value}
        rowHeight={optionHeight * scale}
        searchHeight={searchable ? SEARCH_HEIGHT * scale : 0}
        searchPlaceholder={searchPlaceholder}
        filter={filter}
        emptyText={emptyText}
        maxHeight={maxHeight}
        gap={gap}
        insets={insets}
        theme={theme}
        menuStyle={menuStyle}
        renderOption={renderOption}
        onClose={() => close()}
        onSelect={(chosen) => close({ value: chosen })}
        onClosed={hide}
        onGone={finish}
      />
    </>
  );
}
