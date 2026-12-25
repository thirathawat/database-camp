import type { DiagramLink } from 'modules/exercise/utils/getDiagramLinks/types';
import type { PictureLink } from 'modules/exercise/utils/layoutDiagram/types';

export interface LayoutRowParams {
  names: string[];
  links: DiagramLink[];
}

/** Where a line runs, and the way it leaves the table at each end. */
export interface LineRoute {
  points: PictureLink['points'];
  angles: number[];
}
