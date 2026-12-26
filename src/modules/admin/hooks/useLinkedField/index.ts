import { useEffect } from 'react';
import { useLocation } from 'react-router';
import focusInView from 'common/utils/focusInView';
import focusFirstControl from 'modules/exercise/utils/focusFirstControl';

/**
 * Moves the focus to the field that the address leads to: `#title` is the one
 * with the `name` `title`, or the first control
 * of the part with that ID. A link to it works any number of times.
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
    queueMicrotask(() => {
      const [field] = document.getElementsByName(path);
      const part = field ?? document.getElementById(path);
      part?.closest('details')?.setAttribute('open', '');
      if (field) {
        focusInView(field);
      } else {
        focusFirstControl([path]);
      }
    });
  }, [hash, key]);
}

function decodePath(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return '';
  }
}
