import { describe, expect, it } from 'vitest';
import layoutRow from '.';

describe('layoutRow()', () => {
  it('should widen a table for the lines that meet it from below', () => {
    const links = Array.from({ length: 8 }, () => ({
      from: 0,
      to: 0,
      isMany: [],
    }));

    const layout = layoutRow({ names: ['a'], links });

    expect(layout.tables[0]?.width).toBe(17 * 16);
  });

  it('should run two lines below the tables that meet at one of them', () => {
    const links = [
      { from: 0, to: 2, isMany: [false, true] },
      { from: 3, to: 0, isMany: [true, false] },
    ];
    const box = { y: 8, width: 96, height: 52 };

    const layout = layoutRow({ names: ['a', 'b', 'c', 'd'], links });

    expect(layout).toEqual({
      width: 616,
      height: 108,
      tables: [
        { ...box, x: 8, lines: ['a'] },
        { ...box, x: 176, lines: ['b'] },
        { ...box, x: 344, lines: ['c'] },
        { ...box, x: 512, lines: ['d'] },
      ],
      links: [
        {
          points: [
            [40, 60],
            [40, 88],
            [392, 88],
            [392, 60],
          ],
          ends: [
            { x: 40, y: 60, angle: 90, isMany: false },
            { x: 392, y: 60, angle: 90, isMany: true },
          ],
        },
        {
          points: [
            [560, 60],
            [560, 100],
            [72, 100],
            [72, 60],
          ],
          ends: [
            { x: 560, y: 60, angle: 90, isMany: true },
            { x: 72, y: 60, angle: 90, isMany: false },
          ],
        },
      ],
    });
  });
});
