import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type HostInstance,
} from 'react-native';

import { moveFocus } from './moveFocus';
import { OptionList, type OptionListProps } from './OptionList';
import { useStillPage } from './useStillPage';
import type { useMenuAnimation } from './useMenuAnimation';
import type { Phase } from './useMenuPhase';

type Layout = Pick<OptionListProps<string>, 'trigger' | 'container'>;

type MenuProps<T extends string | number> = Omit<
  OptionListProps<T>,
  keyof Layout | 'currentHeight' | 'focusRef' | 'getStyles' | 'onClose'
> & {
  phase: Phase;
  triggerRef: RefObject<HostInstance | null>;
  menuAnimation: ReturnType<typeof useMenuAnimation>;
  onClose: () => void;
  /** The closing animation has finished. */
  onClosed: () => void;
  /** The modal has left the screen. May be called more than once. */
  onGone: () => void;
};

export function Menu<T extends string | number>({
  phase,
  triggerRef,
  menuAnimation: { animate, getStyles },
  onClose,
  onClosed,
  onGone,
  ...listProps
}: MenuProps<T>) {
  const rootRef = useRef<HostInstance>(null);
  const focusRef = useRef<HostInstance>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [currentHeight, setCurrentHeight] = useState(Infinity);
  // Forget the measurements, so that each opening positions itself afresh.
  if (phase === 'closed' && layout) setLayout(null);

  const visible = phase !== 'closed';
  useStillPage(visible);

  useEffect(() => {
    if (phase === 'closing') {
      animate(0, onClosed);
    } else if (phase === 'open' && layout) {
      // A browser needs the focus at once, or it misses the first keys. Screen
      // readers on phones only find a row once it stands still.
      const focus = () => moveFocus(focusRef.current);
      if (Platform.OS === 'web') focus();
      animate(1, Platform.OS === 'web' ? () => {} : focus);
    }
  }, [phase, layout, animate, onClosed]);

  // Android never calls the modal's onDismiss.
  useEffect(() => {
    if (!visible && Platform.OS !== 'ios') onGone();
  }, [visible, onGone]);

  function measure() {
    const trigger = triggerRef.current;
    const root = rootRef.current;
    if (!trigger || !root) return;
    trigger.measureInWindow((x, y, width, height) => {
      root.measureInWindow((rootX, rootY, rootWidth, rootHeight) => {
        setLayout({
          // The modal may not start where the app's window does.
          trigger: { x: x - rootX, y: y - rootY, width, height },
          container: {
            x: rootX,
            y: rootY,
            width: rootWidth,
            height: rootHeight,
          },
        });
      });
    });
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
      aria-label={listProps.label}
    >
      <View
        ref={rootRef}
        style={styles.root}
        onLayout={({ nativeEvent }) =>
          setCurrentHeight(nativeEvent.layout.height)
        }
        onAccessibilityEscape={onClose}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
          tabIndex={-1}
          importantForAccessibility="no"
          testID="motion-select-backdrop"
        />
        {layout && (
          <OptionList
            {...listProps}
            {...layout}
            currentHeight={currentHeight}
            focusRef={focusRef}
            onClose={onClose}
            getStyles={getStyles}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
