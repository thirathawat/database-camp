import type { Hint } from 'modules/api/types';
import type { ClosedHintProps } from 'modules/course/pages/ActivityPage/components/ClosedHint/types';

export interface HintItemProps extends Omit<
  ClosedHintProps,
  'cost' | 'onOpen'
> {
  hint: Hint;
  /** Whether no earlier hint is still closed. */
  isNext: boolean;
  /** Whether it was opened during this visit. */
  isNew: boolean;
  onOpen: (hint: Hint) => void;
  /** Given once the hint is open. */
  text?: string;
}
