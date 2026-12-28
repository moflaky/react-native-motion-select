import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type EventSubscription,
  type HostInstance,
} from 'react-native';

import { Menu, type Phase } from './Menu';
import type { MotionSelectProps } from './types';
import { useMenuAnimation } from './useMenuAnimation';

const NO_INSETS = { top: 0, bottom: 0 };

export function MotionSelect<T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabel,
  placeholder = 'Select…',
  disabled = false,
  animation,
  duration,
  easing,
  optionHeight = 48,
  maxHeight = 320,
  insets = NO_INSETS,
  renderTrigger,
  renderOption,
  style,
  menuStyle,
  testID,
}: MotionSelectProps<T>) {
  const [phase, setPhase] = useState<Phase>('closed');
  const menuAnimation = useMenuAnimation({ animation, duration, easing });
  const { progress } = menuAnimation;
  const { width, height, fontScale } = useWindowDimensions();
  const triggerRef = useRef<HostInstance>(null);
  // Set by whatever closes the list first, and cleared once the modal is gone.
  // A ref, because two presses in one tick would both see the same state.
  const closing = useRef<{ value?: T } | null>(null);
  const keyboardWait = useRef<EventSubscription | null>(null);

  const isOpen = phase !== 'closed';
  const selected = options.find((option) => option.value === value) ?? null;

  function stopWaiting() {
    keyboardWait.current?.remove();
    keyboardWait.current = null;
  }

  function open() {
    if (isOpen || keyboardWait.current) return;
    // React Native can't dismiss a keyboard opened by a web view or native field.
    if (Keyboard.isVisible() && TextInput.State.currentlyFocusedInput()) {
      // The trigger may move as the keyboard leaves, so wait before measuring.
      keyboardWait.current = Keyboard.addListener('keyboardDidHide', () => {
        stopWaiting();
        show();
      });
      Keyboard.dismiss();
    } else {
      show();
    }
  }

  function show() {
    // In case iOS has not reported the previous dismissal yet.
    finish();
    setPhase('open');
  }

  function close(choice: { value?: T }) {
    if (closing.current) return;
    closing.current = choice;
    setPhase('closing');
  }

  // Runs after the modal is gone, so that onChange may open another one.
  function finish() {
    const choice = closing.current;
    if (!choice) return;
    closing.current = null;
    // Before onChange, so as not to take focus from a modal that it opens.
    if (triggerRef.current) {
      AccessibilityInfo.sendAccessibilityEvent(triggerRef.current, 'focus');
    }
    if (choice.value !== undefined && choice.value !== value) {
      onChange(choice.value);
    }
  }

  const hide = useCallback(() => setPhase('closed'), []);

  useEffect(() => () => keyboardWait.current?.remove(), []);

  // A rotation or resize leaves the list in the wrong place, so drop it at once.
  useEffect(() => {
    progress.setValue(0);
    hide();
  }, [width, height, progress, hide]);

  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <>
      <Pressable
        ref={triggerRef}
        style={[
          !renderTrigger && styles.trigger,
          !renderTrigger && disabled && styles.disabled,
          style,
        ]}
        onPress={open}
        disabled={disabled}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        accessibilityState={{ expanded: isOpen, disabled }}
        testID={testID}
      >
        {renderTrigger ? (
          renderTrigger({ selected, isOpen, disabled, progress })
        ) : (
          <>
            <Text numberOfLines={1} style={styles.label}>
              {selected?.label ?? placeholder}
            </Text>
            <Animated.View style={{ transform: [{ rotate }] }}>
              <View style={styles.chevron} />
            </Animated.View>
          </>
        )}
      </Pressable>

      <Menu
        phase={phase}
        triggerRef={triggerRef}
        menuAnimation={menuAnimation}
        options={options}
        value={value}
        // Rows grow with large text, but never shrink below the given height.
        rowHeight={optionHeight * Math.max(fontScale, 1)}
        maxHeight={maxHeight}
        insets={insets}
        menuStyle={menuStyle}
        renderOption={renderOption}
        onClose={() => close({})}
        onSelect={(chosen) => close({ value: chosen })}
        onClosed={hide}
        onGone={finish}
      />
    </>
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
