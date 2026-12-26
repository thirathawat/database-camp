import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('createExercisePart()', async () => {
  const { default: createExercisePart } = await import('.');

  const id = expect.stringMatching(/^[0-9a-f]{32}$/) as string;

  it.each([
    [ExerciseKind.MultipleChoice, { id, text: '', isCorrect: false }],
    [ExerciseKind.Matching, { left: '', right: '' }],
    [ExerciseKind.Completion, { id, before: '', text: '', after: '' }],
    [ExerciseKind.Grouping, { name: '', items: [''] }],
  ] as const)('should make an empty part of %s', (kind, part) => {
    expect(createExercisePart(kind)).toEqual(part);
  });

  it('should give each part an ID of its own', () => {
    expect(createExercisePart(ExerciseKind.Completion).id).not.toBe(
      createExercisePart(ExerciseKind.Completion).id,
    );
  });
});
