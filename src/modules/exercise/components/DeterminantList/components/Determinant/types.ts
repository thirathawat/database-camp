import type { DependencyChange } from 'modules/exercise/utils/changeDependencies/types';

export interface DeterminantProps {
  /** Of the list. */
  id: string;
  /** Counted from 0, as is the determinant. */
  dependency: number;
  determinant: number;
  text: string;
  /** Whether the exercise wrote it, so that it cannot be changed. */
  isGiven: boolean;
  isRemovable: boolean;
  options: string[];
  onChange: (change: DependencyChange) => void;
}
