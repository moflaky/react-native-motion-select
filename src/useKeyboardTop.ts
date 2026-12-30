import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** Where the top of the keyboard is on the screen, or null while it is hidden. */
export function useKeyboardTop() {
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    // Android has no "will" events.
    const isIOS = Platform.OS === 'ios';
    const subscriptions = [
      Keyboard.addListener(
        isIOS ? 'keyboardWillShow' : 'keyboardDidShow',
        ({ endCoordinates }) => setTop(endCoordinates.screenY)
      ),
      Keyboard.addListener(isIOS ? 'keyboardWillHide' : 'keyboardDidHide', () =>
        setTop(null)
      ),
    ];
    return () => subscriptions.forEach((each) => each.remove());
  }, []);

  return top;
}
