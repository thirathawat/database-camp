import { describe, expect, it } from 'vitest';
import type { AuthoredExercise } from 'modules/admin/types';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';

describe('holdsText()', async () => {
  const { default: holdsText } = await import('.');

  it.each([
    ExerciseKind.MultipleChoice,
    ExerciseKind.Matching,
    ExerciseKind.Completion,
    ExerciseKind.Grouping,
  ] as const)('should be false for a new exercise of %s', (kind) => {
    expect(holdsText(createExercise(kind))).toBe(false);
  });

  it.each<[AuthoredExercise, boolean]>([
    [{ kind: ExerciseKind.Matching, pairs: [], decoys: ['', 'key'] }, true],
    [{ kind: ExerciseKind.Matching, pairs: [], decoys: [' '] }, false],
    [
      {
        kind: ExerciseKind.Matching,
        pairs: [{ left: 'a', right: '' }],
        decoys: [],
      },
      true,
    ],
  ])('should tell whether %o has been written in', (exercise, isWritten) => {
    expect(holdsText(exercise)).toBe(isWritten);
  });
});
