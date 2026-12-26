import type { RefObject } from 'react';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';

export interface UseRevisionRequestReturn extends UseRequestReturn {
  /** The `ref` of the button that sends, which a message pushes down. */
  buttonRef: RefObject<HTMLButtonElement | null>;
}
