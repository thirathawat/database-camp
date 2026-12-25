import { useEffect, useRef } from 'react';
import { SITE_NAME } from 'common/locales';
import focusWithoutScroll from 'common/utils/focusWithoutScroll';
import type { UsePageHeadingParams } from './types';

/**
 * Names the document after the `h1` of the page and moves the focus there when
 * another page is opened. A page only has to render its title, also late.
 *
 * @example
 * ```ts
 * usePageHeading({ main, pathname })
 * ```
 */
export default function usePageHeading({
  main,
  pathname,
}: UsePageHeadingParams): void {
  const previousPathRef = useRef<string>(undefined);

  useEffect(() => {
    if (!main) {
      return;
    }
    const previousPath = previousPathRef.current;
    let isFocusPending =
      previousPath !== undefined && previousPath !== pathname;
    previousPathRef.current = pathname;

    const followHeading = () => {
      const heading = main.querySelector('h1');
      document.title = heading?.textContent
        ? `${heading.textContent} | ${SITE_NAME}`
        : SITE_NAME;
      if (heading && isFocusPending) {
        isFocusPending = false;
        // The router has already set where the new page is scrolled to.
        focusWithoutScroll(heading);
      }
    };
    // A focus that moved while the title was not there stays where it is.
    const handleFocusIn = () => {
      isFocusPending = false;
    };
    const observer = new MutationObserver(followHeading);
    observer.observe(main, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    document.addEventListener('focusin', handleFocusIn);
    followHeading();

    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [main, pathname]);
}
