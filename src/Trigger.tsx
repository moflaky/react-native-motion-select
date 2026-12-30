import type { RefObject } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  type HostInstance,
} from 'react-native';

import { Chevron, Cross } from './marks';
import type { MotionMultiSelectProps, Option, Theme } from './types';

type TriggerProps<T extends string | number> = Pick<
  MotionMultiSelectProps<T>,
  'accessibilityLabel' | 'onClear' | 'renderTrigger' | 'style' | 'testID'
> & {
  ref: RefObject<HostInstance | null>;
  selected: Option<T>[];
  placeholder: string;
  clearLabel: string;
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
  onClear,
  clearLabel,
  accessibilityLabel,
  renderTrigger,
  style,
  testID,
}: TriggerProps<T>) {
  const hasSelection = selected.length > 0;
  const text = hasSelection
    ? selected.map((option) => option.label).join(', ')
    : placeholder;
  const canClear = onClear && hasSelection && !disabled;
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
      // Screen readers see the trigger as one element, so they can't reach the
      // button inside it.
      accessibilityActions={
        canClear ? [{ name: 'clear', label: clearLabel }] : undefined
      }
      onAccessibilityAction={({ nativeEvent }) => {
        if (canClear && nativeEvent.actionName === 'clear') onClear();
      }}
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
                color: hasSelection ? theme.text : theme.mutedText,
                fontFamily: theme.fontFamily,
              },
            ]}
          >
            {text}
          </Text>
          {canClear && (
            <Pressable
              style={styles.clear}
              onPress={onClear}
              accessibilityRole="button"
              accessibilityLabel={clearLabel}
            >
              <Cross color={theme.mutedText} />
            </Pressable>
          )}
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
  label: { flex: 1, fontSize: 16 },
  // As tall as the trigger, to be easy to hit.
  clear: {
    alignSelf: 'stretch',
    width: 40,
    marginRight: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
