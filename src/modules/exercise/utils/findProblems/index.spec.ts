import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import findProblems from '.';

describe('findProblems()', () => {
  it('should find nothing for an answer of another kind', () => {
    const found = findProblems({
      exercise: { kind: ExerciseKind.Matching, lefts: [], rights: [] },
      answer: { kind: ExerciseKind.Grouping, items: [] },
    });

    expect(found).toBeUndefined();
  });

  it('should number the blanks in the order of the exercise', () => {
    const found = findProblems({
      exercise: {
        kind: ExerciseKind.Completion,
        blanks: [
          { id: 'first', before: '', after: '' },
          { id: 'second', before: '', after: '' },
        ],
        wordBank: ['key'],
      },
      answer: {
        kind: ExerciseKind.Completion,
        blanks: [{ id: 'first', text: 'key' }],
      },
    });

    expect(found?.empty).toEqual([
      { control: 'blank-1', message: 'ยังไม่ได้เลือกคำตอบของ ช่องว่างที่ 2' },
    ]);
  });
});
