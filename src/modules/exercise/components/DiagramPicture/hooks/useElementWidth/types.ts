import type { RefObject } from 'react';

export interface UseElementWidthReturn<Element> {
  /** Goes on the element to measure. */
  ref: RefObject<Element | null>;
  /** In pixels; 0 before the first measure. */
  width: number;
}
