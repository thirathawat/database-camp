import { useEffect, useRef, type RefObject } from 'react';
import type { Problem } from 'modules/api/types';

/**
 * Keeps a button in view when a message about a problem appears above it and
 * pushes it down. Parts that have to change are listed elsewhere, and that list
 * takes the view.
 *
 * @returns The `ref` of the button
 *
 * @example
 * ```tsx
 * const submitRef = useRevealedButton(problem)
 * return <Button ref={submitRef} />
 * ```
 */
export default function useRevealedButton(
  problem: Problem | undefined,
): RefObject<HTMLButtonElement | null> {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (problem && !problem.problems) {
      buttonRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [problem]);

  return buttonRef;
}
