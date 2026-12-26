import { useEffect, type RefObject } from 'react';

/**
 * Scrolls what the learner reaches with the keyboard out from behind the
 * navigation at the bottom. Firefox does not do it for an element that is inside
 * the window already.
 *
 * @example
 * ```ts
 * useRevealFocus(navigationRef)
 * ```
 */
export default function useRevealFocus(
  navigationRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) {
      return;
    }
    // NOTE: A field that is pressed is `:focus-visible` too.
    let isUsingPointer = false;
    const handlePointerDown = () => {
      isUsingPointer = true;
    };
    const handleKeyDown = () => {
      isUsingPointer = false;
    };
    const handleFocusIn = ({ target }: FocusEvent) => {
      if (
        isUsingPointer ||
        !(target instanceof HTMLElement) ||
        // NOTE: What Tab does not reach was given the focus, often with the
        // page left where it is.
        target.tabIndex < 0 ||
        !target.matches('main :focus-visible') ||
        target.closest('dialog') ||
        getComputedStyle(navigation).position !== 'fixed'
      ) {
        return;
      }
      // NOTE: A radio button or a checkbox is shown as its label.
      const shown = target.closest('label') ?? target;
      const box = shown.getBoundingClientRect();
      // NOTE: What is wholly below the window is left there: a Tab has scrolled
      // to it already, and the window that gets the focus back must not jump.
      if (
        box.top < window.innerHeight &&
        box.bottom > navigation.getBoundingClientRect().top
      ) {
        shown.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [navigationRef]);
}
