import { useEffect } from 'react';
import { useLocation } from 'react-router';
import focusInView from 'common/utils/focusInView';

/**
 * Moves the focus to the field that the address leads to: `#title` is the one
 * with the `name` or the ID `title`. A link to it works any number of times.
 *
 * @example
 * ```ts
 * useLinkedField()
 * ```
 */
export default function useLinkedField(): void {
  const { hash, key } = useLocation();

  useEffect(() => {
    const path = decodePath(hash.slice(1));
    if (!path) {
      return;
    }
    // On a page that just opened, the title takes the focus first.
    queueMicrotask(() =>
      focusInView(
        document.getElementsByName(path)[0] ?? document.getElementById(path),
      ),
    );
  }, [hash, key]);
}

function decodePath(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return '';
  }
}
