import { useLayoutEffect, useRef, type RefObject } from 'react';
import focusWithoutScroll from 'common/utils/focusWithoutScroll';

/**
 * Keeps the focus when an element goes away with it inside: it moves to the
 * element that held it, or to the title of the page when that holds the title or
 * is gone too. The page stays scrolled where it is. Once the address has changed
 * it does nothing, as the new page focuses its own title.
 *
 * @example
 * ```ts
 * useFocusHandover(ref)
 * ```
 */
export default function useFocusHandover(
  ref: RefObject<HTMLElement | null>,
): void {
  const shownAtRef = useRef('');
  // NOTE: Per render, as a failure can stay while the address changes.
  useLayoutEffect(() => {
    shownAtRef.current = window.location.pathname;
  });

  useLayoutEffect(() => {
    const element = ref.current;
    return () => {
      // NOTE: The element is still in the page here, and gone just after.
      if (!element?.contains(document.activeElement)) {
        return;
      }
      const part = element.parentElement;
      queueMicrotask(() => {
        if (window.location.pathname === shownAtRef.current) {
          handOver(part);
        }
      });
    };
  }, [ref]);
}

function handOver(part: HTMLElement | null): void {
  // NOTE: Only a focus that was lost is moved, not one that something took.
  if (document.activeElement !== document.body) {
    return;
  }
  const target =
    part?.isConnected && !part.querySelector('h1')
      ? part
      : document.querySelector<HTMLElement>('main h1');
  if (target) {
    focusWithoutScroll(target);
  }
}
