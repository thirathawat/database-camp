import type { Column } from 'modules/api/types';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';

export interface ColumnRowProps {
  /** Of the row. */
  id: string;
  /** What the learner calls the table. */
  tableLabel: string;
  /** Where the column is; both counted from 0. */
  place: { table: number; column: number };
  column: Column;
  /** The column the exercise starts with here. */
  given?: Column;
  options: string[];
  /** Whether the learner can remove the column. */
  isRemovable: boolean;
  onChange: (change: DiagramChange) => void;
}
