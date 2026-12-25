import { describe, expect, it } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import type { Diagram } from 'modules/api/types';
import layoutDiagram from '.';
import type { DiagramLayout, PictureTable } from './types';

const names = ['guest_type', 'branch', 'guest', 'room_reservation_history'];
const link = (from: number, to: number) => ({
  from: String(names[from]),
  to: String(names[to]),
  cardinality: Cardinality.OneToMany,
});
const diagram: Diagram = {
  tables: names.map((name) => ({ name, columns: [] })),
  relationships: [link(0, 1), link(0, 2), link(1, 3), link(3, 3), link(0, 3)],
};

/** Whether any straight part of a line runs through the inside of a table. */
const crossesTable = ({ tables, links }: DiagramLayout): boolean =>
  links.some(({ points }) =>
    points.slice(1).some(([x2, y2], index) => {
      const [x1, y1] = points[index] as [number, number];
      return tables.some(
        ({ x, y, width, height }) =>
          Math.max(x1, x2) > x &&
          Math.min(x1, x2) < x + width &&
          Math.max(y1, y2) > y &&
          Math.min(y1, y2) < y + height,
      );
    }),
  );
const isInside = ({ width, height, links }: DiagramLayout): boolean =>
  links.every(({ points }) =>
    points.every(([x, y]) => x >= 0 && x <= width && y >= 0 && y <= height),
  );

const tableAt = ({ tables }: DiagramLayout, index: number): PictureTable =>
  tables[index] as PictureTable;

describe('layoutDiagram()', () => {
  it('should put the tables beside each other when they fit', () => {
    const layout = layoutDiagram({ diagram, width: 1200 });

    expect(new Set(layout.tables.map((table) => table.y)).size).toBe(1);
    expect(layout.links).toHaveLength(5);
    expect(crossesTable(layout)).toBe(false);
    expect(isInside(layout)).toBe(true);
  });

  it.each([[240], [320], [500]])(
    'should put the tables below each other in %i pixels, with lines beside them',
    (width) => {
      const layout = layoutDiagram({ diagram, width });
      const first = tableAt(layout, 0);
      const second = tableAt(layout, 1);

      expect(second.x).toBe(first.x);
      expect(second.y).toBeGreaterThan(first.y + first.height);
      expect(layout.width).toBe(width);
      expect(crossesTable(layout)).toBe(false);
      expect(isInside(layout)).toBe(true);
    },
  );

  it('should shrink a row only as long as names stay 12 pixels', () => {
    const wide = layoutDiagram({ diagram, width: 2000 });
    const shrunk = layoutDiagram({ diagram, width: wide.width * 0.75 });
    const stacked = layoutDiagram({ diagram, width: wide.width * 0.75 - 1 });

    expect(shrunk).toEqual(wide);
    expect(tableAt(stacked, 1).y).toBeGreaterThan(tableAt(stacked, 0).y);
  });

  it('should join neighbors with a straight line, one at the first table', () => {
    const layout = layoutDiagram({
      diagram: { ...diagram, relationships: [link(1, 0)] },
      width: 1200,
    });
    const left = tableAt(layout, 0);
    const right = tableAt(layout, 1);
    const middle = left.y + left.height / 2;

    expect(layout.links[0]).toEqual({
      points: [
        [right.x, middle],
        [left.x + left.width, middle],
      ],
      ends: [
        { x: right.x, y: middle, angle: 180, isMany: false },
        { x: left.x + left.width, y: middle, angle: 0, isMany: true },
      ],
    });
  });

  it('should break a long name into lines that fit its box', () => {
    const layout = layoutDiagram({ diagram, width: 240 });
    const last = tableAt(layout, 3);

    expect(last.lines.length).toBeGreaterThan(1);
    expect(last.lines.join('')).toBe('room_reservation_history');
    expect(
      Math.max(...last.lines.map((line) => line.length)),
    ).toBeLessThanOrEqual((last.width - 28) / 10);
  });

  it('should call a table without a name by its place', () => {
    const layout = layoutDiagram({
      diagram: { tables: [{ name: '', columns: [] }], relationships: [] },
      width: 600,
    });

    expect(layout.tables[0]?.lines).toEqual(['ตารางที่ 1']);
    expect(layout.links).toEqual([]);
  });
});
