import { PICTURE_SIZE } from 'modules/exercise/constants';
import type { DiagramLink } from 'modules/exercise/utils/getDiagramLinks/types';
import type {
  DiagramLayout,
  PictureLink,
  PictureTable,
} from 'modules/exercise/utils/layoutDiagram/types';
import type { LayoutRowParams, LineRoute } from './types';

/**
 * Places the tables beside each other. Neighbors are joined straight; other
 * lines run below all tables, so that none crosses one.
 */
export default function layoutRow({
  names,
  links,
}: LayoutRowParams): DiagramLayout {
  const size = PICTURE_SIZE;
  const isNeighbor = ({ from, to }: { from: number; to: number }) =>
    Math.abs(from - to) === 1;
  const below = links.filter((link) => !isNeighbor(link));
  const endsBelow = below.flatMap(({ from, to }) => [from, to]);
  const bottom = size.edge + size.boxHeight;
  const countEnds = (index: number) =>
    endsBelow.filter((end) => end === index).length;

  let left = size.edge;
  const tables: PictureTable[] = names.map((name, index) => {
    const width = Math.max(
      size.minBoxWidth,
      name.length * size.charWidth + 2 * size.boxPadding,
      (countEnds(index) + 1) * size.endSpacing,
    );
    const height = size.boxHeight;
    const table = { x: left, y: size.edge, width, height, lines: [name] };
    left += width + size.rowGap;
    return table;
  });

  const taken = names.map(() => 0);
  const takeBottomEnd = (index: number) => {
    const table = tables[index] as PictureTable;
    taken[index] = (taken[index] ?? 0) + 1;
    return table.x + (table.width * taken[index]) / (countEnds(index) + 1);
  };

  const joinNeighbors = ({ from, to }: DiagramLink): LineRoute => {
    const middle = size.edge + size.boxHeight / 2;
    const goesRight = from < to;
    const sideOf = (index: number, isLeft: boolean) => {
      const table = tables[index] as PictureTable;
      return table.x + (isLeft ? table.width : 0);
    };
    return {
      points: [
        [sideOf(from, goesRight), middle],
        [sideOf(to, !goesRight), middle],
      ],
      angles: goesRight ? [0, 180] : [180, 0],
    };
  };

  const runBelow = (link: DiagramLink): LineRoute => {
    const lane =
      bottom + size.laneStart + below.indexOf(link) * size.laneSpacing;
    const start = takeBottomEnd(link.from);
    const end = takeBottomEnd(link.to);
    return {
      points: [
        [start, bottom],
        [start, lane],
        [end, lane],
        [end, bottom],
      ],
      angles: [90, 90],
    };
  };

  const drawn: PictureLink[] = links.map((link) => {
    const { points, angles } = isNeighbor(link)
      ? joinNeighbors(link)
      : runBelow(link);
    const tips = [points[0], points.at(-1)] as [number, number][];
    const ends = link.isMany.map((many, side) => {
      const [x, y] = tips[side] as [number, number];
      return { x, y, angle: angles[side] as number, isMany: many };
    });
    return { points, ends };
  });

  const lanes = below.length
    ? size.laneStart + (below.length - 1) * size.laneSpacing
    : 0;
  return {
    width: left - size.rowGap + size.edge,
    height: bottom + lanes + size.edge,
    tables,
    links: drawn,
  };
}
