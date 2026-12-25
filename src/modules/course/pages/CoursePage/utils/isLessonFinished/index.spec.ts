import { describe, expect, it } from 'vitest';

describe('isLessonFinished()', async () => {
  const { default: isLessonFinished } = await import('.');

  it.each([
    [3, 3, true],
    [3, 2, false],
    [3, 0, false],
  ])(
    'should read %i activities with %i completed',
    (activityCount, completedCount, isFinished) => {
      expect(isLessonFinished({ activityCount, completedCount })).toBe(
        isFinished,
      );
    },
  );
});
