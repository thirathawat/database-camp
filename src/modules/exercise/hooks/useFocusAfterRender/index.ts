import { useLayoutEffect, useRef } from 'react';
import focusFirstControl from 'modules/exercise/utils/focusFirstControl';

/**
 * Moves the focus once the change that the learner asked for is on the page.
 *
 * @returns Takes the elements to try, when the change is asked for
 */
export default function useFocusAfterRender(): (ids: string[]) => void {
  const requestedRef = useRef<string[]>([]);

  useLayoutEffect(() => {
    if (requestedRef.current.length > 0) {
      focusFirstControl(requestedRef.current);
      requestedRef.current = [];
    }
  });

  return (ids) => {
    requestedRef.current = ids;
  };
}
