import type { ReactNode, Ref } from 'react';
import type { ResultKind } from './constants';

export interface ResultPanelProps {
  kind: ResultKind;
  /** Words only, because they stand in one paragraph. */
  children: ReactNode;
  /** Where the parent places it. */
  className?: string;
  /** The panel, for the focus to move to. */
  ref?: Ref<HTMLParagraphElement>;
}
