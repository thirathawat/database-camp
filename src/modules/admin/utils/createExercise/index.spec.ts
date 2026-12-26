import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('createExercise()', async () => {
  const { default: createExercise } = await import('.');

  const id = expect.stringMatching(/^[0-9a-f]{32}$/) as string;

  const table = {
    name: '',
    columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
  };

  it.each([
    [
      ExerciseKind.MultipleChoice,
      {
        options: [
          { id, text: '', isCorrect: false },
          { id, text: '', isCorrect: false },
        ],
      },
    ],
    [ExerciseKind.Matching, { pairs: [{ left: '', right: '' }], decoys: [] }],
    [
      ExerciseKind.Completion,
      { blanks: [{ id, before: '', after: '', text: '' }], decoys: [] },
    ],
    [
      ExerciseKind.Grouping,
      {
        groups: [
          { name: '', items: [''] },
          { name: '', items: [''] },
        ],
      },
    ],
    [
      ExerciseKind.FunctionalDependencies,
      {
        dependencies: [
          {
            determinants: [{ text: '', isGiven: false }],
            dependent: { text: '', isGiven: false },
          },
        ],
        decoys: [],
        showsGaps: true,
      },
    ],
    [
      ExerciseKind.Diagram,
      {
        solution: { tables: [table], relationships: [] },
        given: { tables: [], relationships: [] },
        decoyTables: [],
        decoyColumns: [],
        showsGaps: true,
      },
    ],
    [
      ExerciseKind.PeerReview,
      {
        diagramActivityId: '',
        samples: [{ id, diagram: { tables: [table], relationships: [] } }],
      },
    ],
  ] as const)('should start %s with its smallest form', (kind, parts) => {
    expect(createExercise(kind)).toEqual({ kind, ...parts });
  });

  it('should give each option an ID of its own', () => {
    const { options } = createExercise(ExerciseKind.MultipleChoice);

    expect(options[0]?.id).not.toBe(options[1]?.id);
  });
});
