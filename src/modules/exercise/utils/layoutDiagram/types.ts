import type { Diagram } from 'modules/api/types';

export interface LayoutDiagramParams {
  diagram: Diagram;
  /** The room there is for the picture, in pixels. */
  width: number;
}

export interface PictureTable {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The name, in as many lines as the box needs. */
  lines: string[];
}

/** Where a line meets a table. */
export interface LinkEnd {
  x: number;
  y: number;
  /** Degrees; the way the line leaves the table, 0 to the right. */
  angle: number;
  isMany: boolean;
}

export interface PictureLink {
  points: [number, number][];
  /** None while the relationship has no cardinality. */
  ends: LinkEnd[];
}

export interface DiagramLayout {
  width: number;
  height: number;
  tables: PictureTable[];
  links: PictureLink[];
}
