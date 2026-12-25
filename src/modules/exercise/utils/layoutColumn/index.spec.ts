import { describe, expect, it } from 'vitest';
import layoutColumn from '.';

describe('layoutColumn()', () => {
  it('should make a table tall enough for its lines, each at its own height', () => {
    const links = Array.from({ length: 4 }, () => ({
      from: 0,
      to: 1,
      isMany: [false, true],
    }));

    const layout = layoutColumn({ names: ['a', 'b'], links, width: 300 });
    const starts = layout.links.map((link) => link.points[0]?.[1]);
    const lanes = layout.links.map((link) => link.points[1]?.[0]);

    expect(layout.tables[0]?.height).toBe(5 * 16);
    expect(new Set(starts).size).toBe(4);
    expect(new Set(lanes).size).toBe(4);
  });
  it('should end each line at its two tables, pointing away from them', () => {
    const links = [{ from: 0, to: 1, isMany: [false, true] }];

    const layout = layoutColumn({ names: ['a', 'b'], links, width: 300 });

    expect(layout.links[0]?.ends).toEqual([
      { x: 104, y: 34, angle: 0, isMany: false },
      { x: 104, y: 102, angle: 0, isMany: true },
    ]);
  });
});
