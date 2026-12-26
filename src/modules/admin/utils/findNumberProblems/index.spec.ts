import { describe, expect, it } from 'vitest';
import { UnsendableCode } from 'modules/admin/constants';

describe('findNumberProblems()', async () => {
  const { default: findNumberProblems } = await import('.');

  it('should find nothing in content that can be sent', () => {
    expect(
      findNumberProblems({ title: '', position: 1, exercise: null, hints: [] }),
    ).toEqual([]);
  });

  it('should lead to every number that was not understood', () => {
    expect(
      findNumberProblems({
        position: NaN,
        activities: [{ points: 5 }, { points: 1, hints: [{ cost: NaN }] }],
      }),
    ).toEqual([
      { path: 'position', code: UnsendableCode.NotWholeNumber },
      {
        path: 'activities[1].hints[0].cost',
        code: UnsendableCode.NotWholeNumber,
      },
    ]);
  });
});
