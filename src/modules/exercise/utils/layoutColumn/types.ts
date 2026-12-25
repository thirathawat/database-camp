import type { DiagramLink } from 'modules/exercise/utils/getDiagramLinks/types';

export interface LayoutColumnParams {
  names: string[];
  links: DiagramLink[];
  width: number;
}
