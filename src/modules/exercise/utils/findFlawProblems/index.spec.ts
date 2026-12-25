import { describe, expect, it } from 'vitest';
import { Flaw } from 'modules/api/constants';
import findFlawProblems from '.';

describe('findFlawProblems()', () => {
  it('should find a review empty until something is chosen', () => {
    expect(findFlawProblems(undefined)).toEqual({
      unfit: [],
      empty: [
        {
          control: 'flaw-0',
          message: 'ยังไม่ได้เลือกข้อผิดพลาดที่พบ หรือ "ไม่พบข้อผิดพลาด"',
        },
      ],
    });
  });

  it.each([[[]], [[Flaw.WrongKey, Flaw.ExtraTable]]])(
    'should accept %j, since naming no flaw is an answer too',
    (flaws) => {
      expect(findFlawProblems(flaws)).toEqual({ unfit: [], empty: [] });
    },
  );

  it('should refuse a flaw named twice', () => {
    expect(findFlawProblems([Flaw.WrongKey, Flaw.WrongKey])).toEqual({
      unfit: [{ control: 'flaw-0', message: 'คำตอบมีข้อผิดพลาดซ้ำ' }],
      empty: [],
    });
  });
});
