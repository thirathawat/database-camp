import { describe, expect, it } from 'vitest';
import { Cardinality, ExerciseKind, Flaw } from 'modules/api/constants';
import type { Answer, Exercise, Relationship } from 'modules/api/types';
import checkAnswer from 'modules/exercise/utils/checkAnswer';
import fitAnswer from '.';

const relationship = (
  from: string,
  to: string,
  cardinality = Cardinality.OneToOne,
): Relationship => ({ from, to, cardinality });
const tables = [
  { name: 'a', columns: [] },
  { name: 'b', columns: [] },
];
const relate: Exercise = {
  kind: ExerciseKind.Diagram,
  start: { tables, relationships: [relationship('a', 'b')] },
  tables: [],
  columns: [],
  showsGaps: false,
};
const related = (...relationships: Relationship[]): Answer => ({
  kind: ExerciseKind.Diagram,
  diagram: { tables, relationships },
});
const determine: Exercise = {
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: [{ determinants: ['a'], dependent: 'b' }],
  wordBank: ['c'],
  showsGaps: false,
};
const determined = (...dependents: string[]): Answer => ({
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: dependents.map((dependent) => ({
    determinants: ['a'],
    dependent,
  })),
});

describe('fitAnswer()', () => {
  it.each`
    condition                                | exercise                                                                                                                     | answer                                                                                                | fitted
    ${'options that are still there'}        | ${{ kind: 'MULTIPLE_CHOICE', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], choosesSeveral: true }}              | ${{ kind: 'MULTIPLE_CHOICE', optionIds: ['a', 'c'] }}                                                 | ${{ kind: 'MULTIPLE_CHOICE', optionIds: ['a'] }}
    ${'no option when one has to be chosen'} | ${{ kind: 'MULTIPLE_CHOICE', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], choosesSeveral: false }}             | ${{ kind: 'MULTIPLE_CHOICE', optionIds: ['a', 'b'] }}                                                 | ${{ kind: 'MULTIPLE_CHOICE', optionIds: [] }}
    ${'pairs of items still there'}          | ${{ kind: 'MATCHING', lefts: ['New', 'Old'], rights: ['Table'] }}                                                            | ${{ kind: 'MATCHING', pairs: [{ left: 'Old', right: 'Table' }, { left: 'Gone', right: 'Table' }] }}   | ${{ kind: 'MATCHING', pairs: [{ left: 'New', right: '' }, { left: 'Old', right: 'Table' }] }}
    ${'texts still in the word bank'}        | ${{ kind: 'COMPLETION', blanks: [{ id: '1', before: '', after: '' }, { id: '2', before: '', after: '' }], wordBank: ['x'] }} | ${{ kind: 'COMPLETION', blanks: [{ id: '1', text: 'x' }, { id: '2', text: 'gone' }] }}                | ${{ kind: 'COMPLETION', blanks: [{ id: '1', text: 'x' }, { id: '2', text: '' }] }}
    ${'groups still there'}                  | ${{ kind: 'GROUPING', groups: ['Entity'], items: ['Guest', 'Room'] }}                                                        | ${{ kind: 'GROUPING', items: [{ item: 'Guest', group: 'Gone' }, { item: 'Room', group: 'Entity' }] }} | ${{ kind: 'GROUPING', items: [{ item: 'Guest', group: '' }, { item: 'Room', group: 'Entity' }] }}
    ${'a new answer for another kind'}       | ${{ kind: 'MATCHING', lefts: ['New'], rights: [] }}                                                                          | ${{ kind: 'GROUPING', items: [] }}                                                                    | ${{ kind: 'MATCHING', pairs: [{ left: 'New', right: '' }] }}
  `('should keep $condition', ({ exercise, answer, fitted }) => {
    expect(fitAnswer({ exercise, answer })).toEqual(fitted);
  });

  it.each`
    condition       | exercise     | answer
    ${'dependency'} | ${determine} | ${determined('b', 'c')}
    ${'diagram'}    | ${relate}    | ${related(relationship('a', 'b'), relationship('b', 'b'))}
  `(
    'should keep the answer to an unchanged $condition exercise',
    ({ exercise, answer }) => {
      expect(fitAnswer({ exercise, answer })).toStrictEqual(answer);
    },
  );

  it('should not leave a finished answer complete after a column is lost', () => {
    const exercise: Exercise = {
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [{ determinants: ['guest_id'], dependent: '' }],
      wordBank: ['room'],
      showsGaps: false,
    };
    const answer: Answer = {
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [{ determinants: ['guest_id', 'date'], dependent: 'room' }],
    };

    const fitted = fitAnswer({ exercise, answer });

    expect(checkAnswer({ exercise, answer: fitted }).status).toBe('PARTIAL');
    expect(fitted).toEqual({
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [{ determinants: ['guest_id', ''], dependent: 'room' }],
    });
    expect(fitAnswer({ exercise, answer: fitted })).toStrictEqual(fitted);
  });

  it('should start over when given dependencies changed places', () => {
    const dependencies = [
      { determinants: ['b'], dependent: 'c' },
      { determinants: ['a'], dependent: 'c' },
    ];

    const fitted = fitAnswer({
      exercise: {
        ...determine,
        dependencies: [
          { determinants: ['b'], dependent: '' },
          { determinants: ['a'], dependent: '' },
        ],
      },
      answer: {
        kind: ExerciseKind.FunctionalDependencies,
        dependencies: dependencies.toReversed(),
      },
    });

    expect(fitted).toEqual({
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [
        { determinants: ['b'], dependent: '' },
        { determinants: ['a'], dependent: '' },
      ],
    });
  });

  it('should start over when a given table was renamed', () => {
    const start = { tables: [{ name: 'c', columns: [] }], relationships: [] };

    const fitted = fitAnswer({
      exercise: { ...relate, start },
      answer: related(relationship('a', 'b')),
    });

    expect(fitted).toEqual({ kind: ExerciseKind.Diagram, diagram: start });
  });

  it('should keep the one chosen option of a single choice', () => {
    const answer: Answer = {
      kind: ExerciseKind.MultipleChoice,
      optionIds: ['a'],
    };

    const fitted = fitAnswer({
      exercise: {
        kind: ExerciseKind.MultipleChoice,
        options: [{ id: 'a', text: 'A' }],
        choosesSeveral: false,
      },
      answer,
    });

    expect(fitted).toEqual(answer);
  });

  it.each`
    condition           | chosen
    ${'nothing chosen'} | ${{}}
    ${'no flaw found'}  | ${{ flaws: [] }}
  `('should keep a review with $condition as it is', ({ chosen }) => {
    const answer = {
      kind: ExerciseKind.PeerReview as const,
      submissionId: 's1',
      ...(chosen as { flaws?: Flaw[] }),
    };

    const fitted = fitAnswer({
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
      answer,
    });

    expect(fitted).toStrictEqual(answer);
  });

  it('should start a review afresh for an answer of another kind', () => {
    const fitted = fitAnswer({
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
      answer: { kind: ExerciseKind.Grouping, items: [] },
    });

    expect(fitted).toStrictEqual({
      kind: ExerciseKind.PeerReview,
      submissionId: '',
    });
  });

  it.each`
    condition                                | exercise     | answer                                                    | fitted
    ${'a pair with another cardinality'}     | ${relate}    | ${related(relationship('a', 'b', Cardinality.OneToMany))} | ${related(relationship('a', 'b'))}
    ${'a pair the other way round'}          | ${relate}    | ${related(relationship('b', 'a'))}                        | ${related(relationship('a', 'b'))}
    ${'a dependency now given in its place'} | ${determine} | ${determined('c', 'b')}                                   | ${determined('b')}
  `(
    'should start over rather than repeat a given part for $condition',
    ({ exercise, answer, fitted }) => {
      const refit = fitAnswer({ exercise, answer });

      expect(checkAnswer({ exercise, answer: refit }).status).toBe(
        'UNANSWERED',
      );
      expect(refit).toEqual(fitted);
    },
  );
});
