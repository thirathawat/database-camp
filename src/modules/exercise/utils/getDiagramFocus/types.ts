import type { Diagram } from 'modules/api/types';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';

export interface GetDiagramFocusParams {
  /** The diagram before the change. */
  diagram: Diagram;
  change: DiagramChange;
}
