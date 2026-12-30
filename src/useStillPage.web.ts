import { useEffect } from 'react';

type PageStyle = { overflow: string; scrollbarGutter?: string };
declare const window: { innerWidth: number };
declare const document: {
  documentElement: { clientWidth: number; style: PageStyle };
};

/** Stops the page from scrolling, which would leave the list behind. */
export function useStillPage(isStill: boolean) {
  useEffect(() => {
    if (!isStill) return undefined;
    const { clientWidth, style } = document.documentElement;
    const { overflow, scrollbarGutter } = style;

    if (window.innerWidth > clientWidth) {
      // Removing the scroll bar would make the page wider and move everything,
      // so keep its space. An older browser that can't keeps on scrolling.
      if (scrollbarGutter === undefined) return undefined;
      style.scrollbarGutter = 'stable';
    }
    style.overflow = 'hidden';
    return () => {
      style.overflow = overflow;
      style.scrollbarGutter = scrollbarGutter;
    };
  }, [isStill]);
}
