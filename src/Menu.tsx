import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Animated,
  FlatList,
  I18nManager,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { getMenuPosition, type Rect } from './getMenuPosition';
import type { Insets, MotionSelectProps } from './types';
import type { useMenuAnimation } from './useMenuAnimation';

export type Phase = 'closed' | 'open' | 'closing';

type MenuProps<T extends string | number> = Pick<
  MotionSelectProps<T>,
  'options' | 'value' | 'renderOption' | 'menuStyle'
> & {
  phase: Phase;
  triggerRef: RefObject<HostInstance | null>;
  menuAnimation: ReturnType<typeof useMenuAnimation>;
  rowHeight: number;
  maxHeight: number;
  insets: Insets;
  onClose: () => void;
  onSelect: (value: T) => void;
  /** The closing animation has finished. */
  onClosed: () => void;
  /** The modal has left the screen. May be called more than once. */
  onGone: () => void;
};

export function Menu<T extends string | number>({
  phase,
  triggerRef,
  menuAnimation: { animate, getStyles },
  options,
  value,
  rowHeight,
  maxHeight,
  insets,
  menuStyle,
  renderOption,
  onClose,
  onSelect,
  onClosed,
  onGone,
}: MenuProps<T>) {
  const rootRef = useRef<HostInstance>(null);
  const focusRef = useRef<HostInstance>(null);
  const [rects, setRects] = useState<{ trigger: Rect; root: Rect } | null>(
    null
  );
  // Forget the measurements, so that each opening positions itself afresh.
  if (phase === 'closed' && rects) setRects(null);

  const visible = phase !== 'closed';

  useEffect(() => {
    if (phase === 'closing') {
      animate(0, onClosed);
    } else if (phase === 'open' && rects) {
      animate(1, () => {
        if (focusRef.current) {
          AccessibilityInfo.sendAccessibilityEvent(focusRef.current, 'focus');
        }
      });
    }
  }, [phase, rects, animate, onClosed]);

  // Only iOS calls the modal's onDismiss.
  useEffect(() => {
    if (!visible && Platform.OS !== 'ios') onGone();
  }, [visible, onGone]);

  function measure() {
    const trigger = triggerRef.current;
    const root = rootRef.current;
    if (!trigger || !root) return;
    trigger.measureInWindow((x, y, width, height) => {
      root.measureInWindow((rootX, rootY, rootWidth, rootHeight) => {
        setRects({
          trigger: { x, y, width, height },
          root: { x: rootX, y: rootY, width: rootWidth, height: rootHeight },
        });
      });
    });
  }

  function renderList({ trigger, root }: { trigger: Rect; root: Rect }) {
    const contentHeight = options.length * rowHeight;
    const { left, top, width, height, opensUpward } = getMenuPosition({
      // The modal may not start where the app's window does.
      trigger: { ...trigger, x: trigger.x - root.x, y: trigger.y - root.y },
      container: root,
      contentHeight,
      maxHeight,
      insets,
    });
    const animated = getStyles(height, opensUpward);
    // The border takes a little of the height, so a list that fits would still
    // scroll by a hair if it were allowed to.
    const scrollable = contentHeight > height;
    const selectedIndex = options.findIndex((option) => option.value === value);
    const focusIndex = Math.max(selectedIndex, 0);
    // Starting any further down would leave blank rows below the last option.
    const lastStart = (contentHeight - height) / rowHeight;
    const { borderRadius } = {
      ...styles.menu,
      ...StyleSheet.flatten(menuStyle),
    };
    // Right-to-left layouts swap left and right in styles, but not in measurements.
    const swapped = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
    const side = swapped ? { right: left } : { left };

    return (
      <Animated.View
        style={[styles.window, side, { top, width, height }, animated.window]}
      >
        <Animated.View style={[styles.menu, menuStyle, animated.content]}>
          <FlatList
            style={{ borderRadius }}
            data={options}
            keyExtractor={(option) => String(option.value)}
            getItemLayout={(_, index) => ({
              length: rowHeight,
              offset: rowHeight * index,
              index,
            })}
            initialScrollIndex={Math.min(focusIndex, lastStart)}
            scrollEnabled={scrollable}
            showsVerticalScrollIndicator={scrollable}
            renderItem={({ item, index }) => {
              const isSelected = index === selectedIndex;
              const disabled = item.disabled === true;
              return (
                <Pressable
                  ref={index === focusIndex ? focusRef : null}
                  style={[
                    styles.row,
                    { height: rowHeight },
                    isSelected && styles.selected,
                    disabled && styles.disabled,
                  ]}
                  onPress={() => onSelect(item.value)}
                  disabled={disabled}
                  accessibilityRole="menuitem"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: isSelected, disabled }}
                >
                  {renderOption ? (
                    renderOption({ option: item, isSelected })
                  ) : (
                    <Text numberOfLines={1} style={styles.label}>
                      {item.label}
                    </Text>
                  )}
                </Pressable>
              );
            }}
          />
        </Animated.View>
      </Animated.View>
    );
  }

  // statusBarTranslucent stays unset, which keeps Android offsets right:
  // https://github.com/crossplatformkorea/cpk-ui/pull/74
  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      // iOS modals are portrait-only unless told otherwise.
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
      onShow={measure}
      onRequestClose={onClose}
      onDismiss={onGone}
    >
      <View ref={rootRef} style={styles.root} onAccessibilityEscape={onClose}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
          importantForAccessibility="no"
          testID="motion-select-backdrop"
        />
        {rects && renderList(rects)}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // box-none: the window covers the trigger while unfolding, but is empty there.
  window: { position: 'absolute', pointerEvents: 'box-none' },
  // No overflow: 'hidden' here, as that would hide a shadow from menuStyle.
  menu: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
  row: { justifyContent: 'center', paddingHorizontal: 12 },
  selected: { backgroundColor: '#eee' },
  disabled: { opacity: 0.4 },
  label: { color: '#111', fontSize: 16 },
});
