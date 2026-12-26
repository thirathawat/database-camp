import type { ErrorOf } from 'modules/admin/types';

export interface DecoyListProps {
  path: string;
  /** What the decoys are, such as words without a pair. */
  title: string;
  /** Names a decoy by its number. */
  nameOf?: (number: number) => string;
  addLabel?: string;
  decoys: string[];
  onChange: (decoys: string[]) => void;
  errorOf: ErrorOf;
}
