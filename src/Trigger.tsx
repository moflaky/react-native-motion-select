import type { RefObject } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  type HostInstance,
} from 'react-native';

import { Chevron } from './marks';
import type { MotionSelectProps, Option, Theme } from './types';

type TriggerProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'accessibilityLabel' | 'renderTrigger' | 'style' | 'testID'
> & {
  ref: RefObject<HostInstance | null>;
  selected: Option<T> | null;
  placeholder: string;
  disabled: boolean;
  isOpen: boolean;
  theme: Theme;
  progress: Animated.Value;
  onPress: () => void;
};

export function Trigger<T extends string | number>({
  ref,
  selected,
  placeholder,
  disabled,
  isOpen,
  theme,
  progress,
  onPress,
  accessibilityLabel,
  renderTrigger,
  style,
  testID,
}: TriggerProps<T>) {
  const text = selected?.label ?? placeholder;
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <Pressable
      ref={ref}
      style={[
        !renderTrigger && [
          styles.trigger,
          {
            backgroundColor: theme.background,
            borderColor: theme.border,
            borderRadius: theme.radius,
          },
        ],
        !renderTrigger && disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="combobox"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text }}
      accessibilityState={{ expanded: isOpen, disabled }}
      testID={testID}
    >
      {renderTrigger ? (
        renderTrigger({ selected, isOpen, disabled, progress })
      ) : (
        <>
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              {
                color: selected ? theme.text : theme.mutedText,
                fontFamily: theme.fontFamily,
              },
            ]}
          >
            {text}
          </Text>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Chevron color={theme.mutedText} />
          </Animated.View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  disabled: { opacity: 0.4 },
  label: { flexShrink: 1, fontSize: 16 },
});
