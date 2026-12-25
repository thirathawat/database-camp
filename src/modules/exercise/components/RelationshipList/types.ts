import type { Relationship } from 'modules/api/types';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';

export interface RelationshipListProps {
  /** The id of the exercise's field. */
  id: string;
  relationships: Relationship[];
  /** The relationships the exercise starts with. */
  given: Relationship[];
  tableNames: string[];
  /** Whether the learner can add and remove parts. */
  canAddParts: boolean;
  onChange: (change: DiagramChange) => void;
}
