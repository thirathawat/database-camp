import { useEffect, type RefObject } from 'react';
import { NAVIGATION_HEIGHT_PROPERTY } from './constants';

/**
 * Keeps a CSS property of the document as high as the navigation, which grows
 * with the text and wraps on a narrow screen.
 *
 * @example
 * ```ts
 * useNavigationHeightProperty(navigationRef)
 * ```
 */
export default function useNavigationHeightProperty(
  navigationRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) {
      return;
    }
    const { style } = document.documentElement;
    const observer = new ResizeObserver(() => {
      style.setProperty(
        NAVIGATION_HEIGHT_PROPERTY,
        `${navigation.offsetHeight}px`,
      );
    });
    observer.observe(navigation);

    return () => {
      observer.disconnect();
      style.removeProperty(NAVIGATION_HEIGHT_PROPERTY);
    };
  }, [navigationRef]);
}
