import { PICTURE_SIZE } from 'modules/exercise/constants';
import type {
  DiagramLayout,
  PictureLink,
  PictureTable,
} from 'modules/exercise/utils/layoutDiagram/types';
import wrapName from 'modules/exercise/utils/wrapName';
import type { LayoutColumnParams } from './types';

/**
 * Places the tables below each other. Every line runs in the margin beside
 * them, each in a lane of its own.
 */
export default function layoutColumn({
  names,
  links,
  width,
}: LayoutColumnParams): DiagramLayout {
  const size = PICTURE_SIZE;
  const margin = links.length
    ? size.laneStart + (links.length - 1) * size.laneSpacing + size.edge
    : size.edge;
  const longest = Math.max(0, ...names.map((name) => name.length));
  const boxWidth = Math.max(
    size.minBoxWidth,
    Math.min(
      longest * size.charWidth + 2 * size.boxPadding,
      width - size.edge - margin,
    ),
  );
  const maxLength = Math.floor(
    (boxWidth - 2 * size.boxPadding) / size.charWidth,
  );
  const allEnds = links.flatMap(({ from, to }) => [from, to]);
  const countEnds = (index: number) =>
    allEnds.filter((end) => end === index).length;

  let top = size.edge;
  const tables: PictureTable[] = names.map((name, index) => {
    const lines = wrapName({ name, maxLength });
    const height = Math.max(
      size.boxHeight,
      lines.length * size.lineHeight + 2 * size.boxPadding,
      (countEnds(index) + 1) * size.endSpacing,
    );
    const table = { x: size.edge, y: top, width: boxWidth, height, lines };
    top += height + size.columnGap;
    return table;
  });

  const taken = names.map(() => 0);
  const takeEndHeight = (index: number) => {
    const table = tables[index] as PictureTable;
    taken[index] = (taken[index] ?? 0) + 1;
    return table.y + (table.height * taken[index]) / (countEnds(index) + 1);
  };
  const side = size.edge + boxWidth;

  const drawn: PictureLink[] = links.map(({ from, to, isMany }, lane) => {
    const x = side + size.laneStart + lane * size.laneSpacing;
    const heights = [takeEndHeight(from), takeEndHeight(to)] as const;
    return {
      points: [
        [side, heights[0]],
        [x, heights[0]],
        [x, heights[1]],
        [side, heights[1]],
      ],
      ends: isMany.map((many, at) => {
        const y = heights[at] as number;
        return { x: side, y, angle: 0, isMany: many };
      }),
    };
  });

  return {
    width: Math.max(width, side + margin),
    height: top - size.columnGap + size.edge,
    tables,
    links: drawn,
  };
}
