import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  Keyboard,
  Platform,
  TextInput,
  useWindowDimensions,
  type Animated,
  type EventSubscription,
  type HostInstance,
} from 'react-native';

import { moveFocus } from './moveFocus';

export type Phase = 'closed' | 'open' | 'closing';

type Settings<T> = {
  triggerRef: RefObject<HostInstance | null>;
  progress: Animated.Value;
  /** The list is gone, after this option was chosen. */
  onChosen: (value: T) => void;
  onOpenChange?: (isOpen: boolean) => void;
};

/** Opens and closes the list, one step at a time. */
export function useMenuPhase<T extends string | number>({
  triggerRef,
  progress,
  onChosen,
  onOpenChange,
}: Settings<T>) {
  const [phase, setPhase] = useState<Phase>('closed');
  const { width, height } = useWindowDimensions();
  // Set by whatever closes the list first, and cleared once the modal is gone.
  // A ref, because two presses in one tick would both see the same state.
  const closing = useRef<{ value?: T } | null>(null);
  // Whether onOpenChange has been told about an opening, but not its closing.
  const toldOpen = useRef(false);
  const keyboardWait = useRef<EventSubscription | null>(null);

  function stopWaiting() {
    keyboardWait.current?.remove();
    keyboardWait.current = null;
  }

  function open() {
    if (phase !== 'closed' || keyboardWait.current) return;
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
    toldOpen.current = true;
    onOpenChange?.(true);
  }

  function close(choice: { value?: T } = {}) {
    stopWaiting();
    if (phase === 'closed' || closing.current) return;
    closing.current = choice;
    setPhase('closing');
  }

  // Runs after the modal is gone, so that onChosen may open another one.
  function finish() {
    const choice = closing.current;
    closing.current = null;
    if (choice) {
      // Before onChosen, so as not to take focus from a modal that it opens.
      moveFocus(triggerRef.current);
      if (choice.value !== undefined) onChosen(choice.value);
    }
    // A rotation closes the list without a choice.
    if (toldOpen.current) {
      toldOpen.current = false;
      // After onChosen, so that a form validates the new value.
      onOpenChange?.(false);
    }
  }

  const hide = useCallback(() => setPhase('closed'), []);

  useEffect(() => () => keyboardWait.current?.remove(), []);

  // In a phone browser, the keyboard for the search field changes the height too.
  const size = Platform.OS === 'web' ? width : `${width}x${height}`;

  // A rotation or resize leaves the list in the wrong place, so drop it at once.
  useEffect(() => {
    progress.setValue(0);
    hide();
  }, [size, progress, hide]);

  return { phase, open, close, hide, finish };
}
