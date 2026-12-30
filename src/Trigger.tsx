import type { RefObject } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import type { MotionSelectProps, Option } from './types';

type TriggerProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'accessibilityLabel' | 'renderTrigger' | 'style' | 'testID'
> & {
  ref: RefObject<HostInstance | null>;
  selected: Option<T> | null;
  placeholder: string;
  disabled: boolean;
  isOpen: boolean;
  progress: Animated.Value;
  onPress: () => void;
};

export function Trigger<T extends string | number>({
  ref,
  selected,
  placeholder,
  disabled,
  isOpen,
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
        !renderTrigger && styles.trigger,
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
          <Text numberOfLines={1} style={styles.label}>
            {text}
          </Text>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <View style={styles.chevron} />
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
    paddingHorizontal: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
  disabled: { opacity: 0.4 },
  label: { flexShrink: 1, color: '#111', fontSize: 16 },
  // Two borders of a square, turned to point down. Without a fixed direction,
  // right-to-left layouts would mirror the borders and point it sideways.
  chevron: {
    direction: 'ltr',
    width: 8,
    height: 8,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#555',
    transform: [{ rotate: '45deg' }],
  },
});
