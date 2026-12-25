import type { Column, Diagram, Relationship } from 'modules/api/types';

/** One thing a learner does to a diagram. Parts are counted from 0. */
export type DiagramChange =
  | { type: 'addTable' }
  | { type: 'renameTable'; table: number; name: string }
  | { type: 'removeTable'; table: number }
  | { type: 'addColumn'; table: number }
  | { type: 'changeColumn'; table: number; column: number; value: Column }
  | { type: 'removeColumn'; table: number; column: number }
  | { type: 'addRelationship' }
  | { type: 'changeRelationship'; relationship: number; value: Relationship }
  | { type: 'removeRelationship'; relationship: number };

export interface ChangeDiagramParams {
  diagram: Diagram;
  change: DiagramChange;
}
