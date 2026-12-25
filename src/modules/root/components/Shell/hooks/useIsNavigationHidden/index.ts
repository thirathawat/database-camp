import { useCallback, useSyncExternalStore } from 'react';
import { HIDES_NAVIGATION_ATTRIBUTE } from './constants';

/**
 * Tells whether the page asks for the whole screen. It asks by rendering any
 * element with `data-hides-navigation`, for as long as it wants that.
 *
 * @param main - The element that pages are rendered in, once it is there
 *
 * @example
 * ```tsx
 * // In the page
 * <div data-hides-navigation={isAnswering || undefined} />
 * ```
 */
export default function useIsNavigationHidden(
  main: HTMLElement | null,
): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!main) {
        return () => {};
      }
      const observer = new MutationObserver(onChange);
      observer.observe(main, {
        subtree: true,
        childList: true,
        attributeFilter: [HIDES_NAVIGATION_ATTRIBUTE],
      });
      return () => observer.disconnect();
    },
    [main],
  );

  return useSyncExternalStore(subscribe, () =>
    Boolean(main?.querySelector(`[${HIDES_NAVIGATION_ATTRIBUTE}]`)),
  );
}
