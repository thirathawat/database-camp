import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import findOptionProblems from '.';

const exercise: ExerciseOf<ExerciseKind.MultipleChoice> = {
  kind: ExerciseKind.MultipleChoice,
  options: [
    { id: 'a', text: 'Guest' },
    { id: 'b', text: 'Room' },
  ],
  choosesSeveral: true,
};

describe('findOptionProblems()', () => {
  it('should find nothing wrong with options of the exercise', () => {
    expect(findOptionProblems({ exercise, optionIds: ['a', 'b'] })).toEqual({
      unfit: [],
      empty: [],
    });
  });

  it('should name the answer without a chosen option', () => {
    expect(findOptionProblems({ exercise, optionIds: [] })).toEqual({
      unfit: [],
      empty: [{ control: 'option-0', message: 'ยังไม่ได้เลือกคำตอบ' }],
    });
  });

  it.each`
    condition                  | optionIds     | message
    ${'another option'}        | ${['c']}      | ${'คำตอบมีตัวเลือกที่ไม่อยู่ในคำถามนี้'}
    ${'the same option twice'} | ${['a', 'a']} | ${'คำตอบเลือกตัวเลือกเดียวกันซ้ำ'}
  `('should refuse $condition', ({ optionIds, message }) => {
    expect(findOptionProblems({ exercise, optionIds }).unfit).toEqual([
      { control: 'option-0', message },
    ]);
  });
});
