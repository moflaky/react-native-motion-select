import type { RefObject } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { Check } from './marks';
import type { CommonProps, Option, Theme } from './types';

// Above and below each row, so that selected neighbors don't blend into one block.
const GAP = 1;

type OptionRowProps<T extends string | number> = Pick<
  CommonProps<T>,
  'renderOption'
> & {
  ref: RefObject<HostInstance | null> | null;
  option: Option<T>;
  isSelected: boolean;
  isMulti: boolean;
  height: number;
  theme: Theme;
  onPress: () => void;
};

export function OptionRow<T extends string | number>({
  ref,
  option,
  isSelected,
  isMulti,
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
        {
          height: height - 2 * GAP,
          borderRadius: Math.max(theme.radius - 4, 0),
        },
        (isSelected || pressed) && { backgroundColor: theme.highlight },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={isMulti ? 'checkbox' : 'menuitem'}
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityState={{
        [isMulti ? 'checked' : 'selected']: isSelected,
        disabled,
      }}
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
  row: {
    justifyContent: 'center',
    marginVertical: GAP,
    paddingHorizontal: 10,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  disabled: { opacity: 0.4 },
  texts: { flex: 1, gap: 1 },
  label: { fontSize: 16, fontWeight: '500' },
  description: { fontSize: 13 },
});
