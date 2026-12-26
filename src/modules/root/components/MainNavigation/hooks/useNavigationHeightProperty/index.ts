import { useLayoutEffect, type RefObject } from 'react';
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
  useLayoutEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) {
      return;
    }
    const { style } = document.documentElement;
    const setHeight = () => {
      style.setProperty(
        NAVIGATION_HEIGHT_PROPERTY,
        `${navigation.offsetHeight}px`,
      );
    };
    // NOTE: The observer reports a frame later, which is after a page that goes
    // back to its end has been scrolled there.
    setHeight();
    const observer = new ResizeObserver(setHeight);
    observer.observe(navigation);

    return () => {
      observer.disconnect();
      style.removeProperty(NAVIGATION_HEIGHT_PROPERTY);
    };
  }, [navigationRef]);
}
