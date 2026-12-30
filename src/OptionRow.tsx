import type { RefObject } from 'react';
import { Pressable, StyleSheet, Text, type HostInstance } from 'react-native';

import type { MotionSelectProps, Option } from './types';

type OptionRowProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'renderOption'
> & {
  ref: RefObject<HostInstance | null> | null;
  option: Option<T>;
  isSelected: boolean;
  height: number;
  onPress: () => void;
};

export function OptionRow<T extends string | number>({
  ref,
  option,
  isSelected,
  height,
  onPress,
  renderOption,
}: OptionRowProps<T>) {
  const disabled = option.disabled === true;

  return (
    <Pressable
      ref={ref}
      style={[
        styles.row,
        { height },
        isSelected && styles.selected,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="menuitem"
      accessibilityLabel={option.label}
      accessibilityState={{ selected: isSelected, disabled }}
    >
      {renderOption ? (
        renderOption({ option, isSelected })
      ) : (
        <Text numberOfLines={1} style={styles.label}>
          {option.label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'center', paddingHorizontal: 12 },
  selected: { backgroundColor: '#eee' },
  disabled: { opacity: 0.4 },
  label: { color: '#111', fontSize: 16 },
});
