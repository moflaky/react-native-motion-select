import type { RefObject } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { Check } from './marks';
import type { MotionSelectProps, Option, Theme } from './types';

type OptionRowProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'renderOption'
> & {
  ref: RefObject<HostInstance | null> | null;
  option: Option<T>;
  isSelected: boolean;
  height: number;
  theme: Theme;
  onPress: () => void;
};

export function OptionRow<T extends string | number>({
  ref,
  option,
  isSelected,
  height,
  theme,
  onPress,
  renderOption,
}: OptionRowProps<T>) {
  const disabled = option.disabled === true;
  const { label, description, icon } = option;

  return (
    <Pressable
      ref={ref}
      style={({ pressed }) => [
        styles.row,
        // Nested corners look even when the inner radius is the smaller one.
        { height, borderRadius: Math.max(theme.radius - 4, 0) },
        (isSelected || pressed) && { backgroundColor: theme.highlight },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="menuitem"
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityState={{ selected: isSelected, disabled }}
    >
      {renderOption ? (
        renderOption({ option, isSelected })
      ) : (
        <View style={styles.content}>
          {icon}
          <View style={styles.texts}>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: theme.text, fontFamily: theme.fontFamily },
              ]}
            >
              {label}
            </Text>
            {description && (
              <Text
                numberOfLines={1}
                style={[
                  styles.description,
                  { color: theme.mutedText, fontFamily: theme.fontFamily },
                ]}
              >
                {description}
              </Text>
            )}
          </View>
          {isSelected && <Check color={theme.accent} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'center', paddingHorizontal: 10 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  disabled: { opacity: 0.4 },
  texts: { flex: 1, gap: 1 },
  label: { fontSize: 16, fontWeight: '500' },
  description: { fontSize: 13 },
});
