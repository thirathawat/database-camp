import type { Relationship } from 'modules/api/types';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';

export interface RelationshipRowProps {
  /** The id of the exercise's field. */
  id: string;
  /** Counted from 0. */
  index: number;
  relationship: Relationship;
  /** The relationship the exercise starts with here. */
  given?: Relationship;
  /** The tables that the diagram has now. */
  tableNames: string[];
  /** Whether the learner can remove the relationship. */
  isRemovable: boolean;
  onChange: (change: DiagramChange) => void;
}
