import { useEffect, useState } from 'react';

type Viewport = {
  height: number;
  offsetTop: number;
  scale: number;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
};
declare const window: { visualViewport?: Viewport };
declare const document: { documentElement: { clientHeight: number } };

// A phone browser's own bars also come and go, but are smaller than this.
const SMALLEST_KEYBOARD = 150;

/** Where the top of a phone browser's keyboard is, or null while it is hidden. */
export function useKeyboardTop() {
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    // The part of the page that is not under the keyboard.
    const viewport = window.visualViewport;
    if (!viewport) return undefined;

    const update = () => {
      const { height, offsetTop, scale } = viewport;
      const covered = document.documentElement.clientHeight - height;
      // Zooming in makes it smaller too.
      const isKeyboard = scale === 1 && covered > SMALLEST_KEYBOARD;
      setTop(isKeyboard ? offsetTop + height : null);
    };
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, []);

  return top;
}
