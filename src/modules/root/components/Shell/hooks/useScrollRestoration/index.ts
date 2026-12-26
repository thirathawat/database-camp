import { useEffect, useLayoutEffect, useRef } from 'react';
import * as v from 'valibot';
import { LOADING_SELECTOR } from 'common/components/LoadingStatus/constants';
import { SiteSessionStorageKey } from 'modules/root/keys';
import { HISTORY_BUTTONS, IGNORED_KEYS, POSITIONS_SCHEMA } from './constants';
import type { UseScrollRestorationParams } from './types';

// NOTE: A tab can refuse its storage; positions then last until a reload.
const readPositions = (): v.InferOutput<typeof POSITIONS_SCHEMA> => {
  try {
    const stored = sessionStorage.getItem(
      SiteSessionStorageKey.ScrollPositions,
    );
    const positions = v.safeParse(POSITIONS_SCHEMA, JSON.parse(stored ?? '{}'));
    return positions.success ? positions.output : {};
  } catch {
    return {};
  }
};

const writePositions = (positions: Record<string, number>) => {
  try {
    sessionStorage.setItem(
      SiteSessionStorageKey.ScrollPositions,
      JSON.stringify(positions),
    );
  } catch {
    // Nothing is lost that the page needs.
  }
};

const isOpenedAnew = () => {
  const [load] = performance.getEntriesByType('navigation');
  return load !== undefined && 'type' in load && load.type === 'navigate';
};

/** Listens for the learner using the wheel, a pointer or a key, or moving the focus. */
const listenForActs = (onAct: () => void): (() => void) => {
  const handlePointerDown = ({ button }: PointerEvent) => {
    if (!HISTORY_BUTTONS.has(button)) {
      onAct();
    }
  };
  const handleWheel = ({ deltaX, deltaY }: WheelEvent) => {
    // NOTE: A swipe to go back goes on moving sideways over the new page.
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      onAct();
    }
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    // NOTE: With a modifier it is a shortcut of the browser, going back and
    // loading again among them.
    const isShortcut = event.altKey || event.ctrlKey || event.metaKey;
    if (!isShortcut && !IGNORED_KEYS.has(event.key)) {
      onAct();
    }
  };
  const handleFocusIn = ({ target: focused }: FocusEvent) => {
    // NOTE: The shell and the pages move the focus to the title themselves. The
    // browser moves it to the main part for any press there, also of the back
    // button of a mouse.
    if (!(focused instanceof HTMLElement && focused.matches('h1, main'))) {
      onAct();
    }
  };

  window.addEventListener('wheel', handleWheel, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('focusin', handleFocusIn);

  return () => {
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('pointerdown', handlePointerDown);
    window.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('focusin', handleFocusIn);
  };
};

/**
 * Puts the page where it was when the learner goes back or forward to it, or
 * loads it again, and starts any other page at the top. A page that still loads
 * is moved once, when all of it and its fonts are there, unless the learner did
 * something first.
 *
 * @example
 * ```ts
 * useScrollRestoration({ main, location })
 * ```
 */
export default function useScrollRestoration({
  main,
  location: { key, pathname },
}: UseScrollRestorationParams): void {
  const positionsRef = useRef<Record<string, number>>(undefined);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = 'auto';
    };
  }, []);

  useLayoutEffect(() => {
    if (!main) {
      return;
    }
    // NOTE: The first entry of every tab has the same key.
    const entry = `${key} ${pathname}`;
    if (!positionsRef.current) {
      positionsRef.current = readPositions();
      // NOTE: An address opened anew has that key too, and is no return to it.
      if (key === 'default' && isOpenedAnew()) {
        positionsRef.current[entry] = 0;
      }
    }
    const positions = positionsRef.current;
    const target = positions[entry] ?? 0;
    let isWaiting = target > 0;
    let knownY = 0;

    const remember = () => {
      positions[entry] = window.scrollY;
    };
    const isLoading = () => main.querySelector(LOADING_SELECTOR) !== null;
    const restore = () => {
      // NOTE: A part can start to load while the fonts do.
      if (isWaiting && !isLoading()) {
        isWaiting = false;
        window.scrollTo(0, target);
      }
    };
    // NOTE: A part that loads can be higher than what replaces it, and the
    // browser then moves the page along, so every part is waited for.
    const restoreOnceLoaded = () => {
      if (isWaiting && !isLoading()) {
        // NOTE: Laying out now asks for the fonts that the text needs.
        main.getBoundingClientRect();
        void document.fonts.ready.then(restore);
      }
    };
    const giveWay = () => {
      if (isWaiting) {
        isWaiting = false;
        remember();
      }
    };
    const handleScroll = () => {
      // NOTE: A page that waits at the top, or is too short to scroll, has not
      // moved and keeps its place.
      if (window.scrollY === knownY) {
        return;
      }
      knownY = window.scrollY;
      isWaiting = false;
      remember();
    };
    // NOTE: A tab in the background can be discarded without another event. A
    // document that goes is hidden too, at times before WebKit reports a scroll.
    const saveWhenHidden = () => {
      if (document.visibilityState === 'hidden') {
        handleScroll();
        writePositions(positions);
      }
    };

    const observer = new MutationObserver(restoreOnceLoaded);
    observer.observe(main, { subtree: true, childList: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', saveWhenHidden);
    const stopListening = listenForActs(giveWay);
    window.scrollTo(0, 0);
    restoreOnceLoaded();

    return () => {
      isWaiting = false;
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', saveWhenHidden);
      stopListening();
    };
  }, [main, key, pathname]);
}
