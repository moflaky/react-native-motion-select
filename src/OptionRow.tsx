import type { RefObject } from 'react';
import {
  Platform,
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
  /** The keyboard of a browser is on this row. */
  isActive: boolean;
  id?: string;
  height: number;
  theme: Theme;
  onPress: () => void;
};

/** Only a browser has a mouse to hover with. */
type RowState = { pressed: boolean; hovered?: boolean };

export function OptionRow<T extends string | number>({
  ref,
  option,
  isSelected,
  isMulti,
  isActive,
  id,
  height,
  theme,
  onPress,
  renderOption,
}: OptionRowProps<T>) {
  const disabled = option.disabled === true;
  const { label, description, icon } = option;
  // Phones have no option role.
  const role =
    Platform.OS === 'web'
      ? {
          'role': 'option' as const,
          'aria-selected': isSelected,
          'tabIndex': -1 as const,
        }
      : isMulti
        ? {
            'accessibilityRole': 'checkbox' as const,
            'aria-checked': isSelected,
          }
        : {
            'accessibilityRole': 'menuitem' as const,
            'aria-selected': isSelected,
          };

  return (
    <Pressable
      ref={ref}
      {...role}
      id={id}
      style={({ pressed, hovered }: RowState) => [
        styles.row,
        // Nested corners look even when the inner radius is the smaller one.
        {
          height: height - 2 * GAP,
          borderRadius: Math.max(theme.radius - 4, 0),
        },
        (isSelected || pressed || hovered) && {
          backgroundColor: theme.highlight,
        },
        isActive && [styles.active, { outlineColor: theme.accent }],
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={description ? `${label}, ${description}` : label}
      aria-disabled={disabled}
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
  active: { outlineWidth: 2, outlineStyle: 'solid', outlineOffset: -2 },
  disabled: { opacity: 0.4 },
  texts: { flex: 1, gap: 1 },
  label: { fontSize: 16, fontWeight: '500' },
  description: { fontSize: 13 },
});
