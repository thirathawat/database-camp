import type { Table } from 'modules/api/types';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';
import type { AllowedNames } from 'modules/exercise/utils/getAllowedNames/types';

export interface TableCardProps {
  /** The id of the exercise's field. */
  id: string;
  /** Counted from 0. */
  index: number;
  table: Table;
  /** The table the exercise starts with here; added ones have none. */
  given?: Table;
  options: AllowedNames;
  /** Whether the learner can add and remove parts. */
  canAddParts: boolean;
  onChange: (change: DiagramChange) => void;
}
