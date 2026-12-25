import type { RefObject } from 'react';

/** Elements the dialog has to render for the hook to work. */
export interface UseModalDialogReturn {
  /** Goes on the `dialog` element. */
  dialogRef: RefObject<HTMLDialogElement | null>;
  /** Goes on the title, which needs `tabIndex={-1}`. */
  titleRef: RefObject<HTMLHeadingElement | null>;
}
