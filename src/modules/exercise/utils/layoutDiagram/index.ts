import { PICTURE_SIZE } from 'modules/exercise/constants';
import { TABLE_LABEL } from 'modules/exercise/locales';
import getDiagramLinks from 'modules/exercise/utils/getDiagramLinks';
import layoutColumn from 'modules/exercise/utils/layoutColumn';
import layoutRow from 'modules/exercise/utils/layoutRow';
import type { DiagramLayout, LayoutDiagramParams } from './types';

/**
 * Lays out the picture of a diagram: the tables in a row, which may be shrunk
 * to the room as long as names stay readable, and otherwise in a column.
 */
export default function layoutDiagram({
  diagram,
  width,
}: LayoutDiagramParams): DiagramLayout {
  const names = diagram.tables.map(({ name }, index) =>
    TABLE_LABEL({ name, position: index + 1 }),
  );
  const links = getDiagramLinks(diagram);
  const row = layoutRow({ names, links });
  const smallest = PICTURE_SIZE.minFontSize / PICTURE_SIZE.fontSize;
  return row.width * smallest <= width
    ? row
    : layoutColumn({ names, links, width });
}
