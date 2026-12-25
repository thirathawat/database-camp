import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import findTableProblems from '.';

describe('findTableProblems()', () => {
  it('should accept a given name although the list does not offer it', () => {
    const found = findTableProblems({
      exercise: {
        kind: ExerciseKind.Diagram,
        start: { tables: [{ name: 'guest', columns: [] }], relationships: [] },
        tables: ['stay'],
        columns: [],
        showsGaps: false,
      },
      tables: [{ name: 'guest', columns: [] }],
    });

    expect(found).toEqual({ unfit: [], empty: [] });
  });

  it('should call a table without a name by its place', () => {
    const found = findTableProblems({
      exercise: {
        kind: ExerciseKind.Diagram,
        start: { tables: [], relationships: [] },
        tables: ['guest'],
        columns: [],
        showsGaps: false,
      },
      tables: [
        { name: 'guest', columns: [] },
        {
          name: '',
          columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
        },
      ],
    });

    expect(found.empty.map(({ message }) => message)).toContain(
      'ตารางที่ 2 ยังไม่ได้เลือกชื่อคอลัมน์ที่ 1',
    );
  });
});
