import type { Dependency } from 'modules/exercise/types';
import type { DependencyChange } from 'modules/exercise/utils/changeDependencies/types';

export interface DependencyItemProps {
  /** The id of the exercise's field. */
  id: string;
  /** Counted from 0. */
  index: number;
  dependency: Dependency;
  /** The dependency the exercise starts with; added ones have none. */
  given?: Dependency;
  options: string[];
  /** Whether the learner can add and remove parts. */
  canAddParts: boolean;
  onChange: (change: DependencyChange) => void;
}
