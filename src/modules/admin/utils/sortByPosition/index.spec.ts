import { describe, expect, it } from 'vitest';

describe('sortByPosition()', async () => {
  const { default: sortByPosition } = await import('.');

  const document = (id: string, title: string, position: number) => ({
    id,
    content: { title, position },
  });

  it('should order by position, then title, then ID, as learners see it', () => {
    const last = document('a', 'A', 2);
    const byId = document('z', 'B', 1);
    const byIdFirst = document('b', 'B', 1);
    const byTitleFirst = document('y', 'A', 1);
    const first = document('x', 'Z', -1);
    const documents = [last, byId, byIdFirst, byTitleFirst, first];

    expect(sortByPosition(documents)).toEqual([
      first,
      byTitleFirst,
      byIdFirst,
      byId,
      last,
    ]);
    expect(documents[0]).toBe(last);
  });

  it('should compare titles by code, as the server does', () => {
    const upper = document('a', 'Z', 1);
    const lower = document('b', 'a', 1);

    expect(sortByPosition([lower, upper])).toEqual([upper, lower]);
  });
});
