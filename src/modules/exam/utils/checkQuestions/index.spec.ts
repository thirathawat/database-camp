import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { Answer, Question } from 'modules/api/types';
import { AnswerStatus } from 'modules/exercise/constants';

describe('checkQuestions()', async () => {
  const { default: checkQuestions } = await import('.');

  const match = (id: string): Question => ({
    id,
    story: '',
    prompt: 'Pair.',
    exercise: {
      kind: ExerciseKind.Matching,
      lefts: ['Attribute', 'Relation'],
      rights: ['Column', 'Table'],
    },
  });
  const pairs = (first: string, second: string): Answer => ({
    kind: ExerciseKind.Matching,
    pairs: [
      { left: 'Attribute', right: first },
      { left: 'Relation', right: second },
    ],
  });
  const diagram: Question = {
    id: 'd',
    story: '',
    prompt: 'Draw.',
    exercise: {
      kind: ExerciseKind.Diagram,
      start: { tables: [], relationships: [] },
      tables: ['guest'],
      columns: [],
      showsGaps: false,
    },
  };

  it('should number the questions and say how far each answer is', () => {
    const checked = checkQuestions({
      questions: [match('a'), match('b'), match('c'), diagram],
      answers: {
        b: pairs('Column', ''),
        c: pairs('Column', 'Table'),
        d: {
          kind: ExerciseKind.Diagram,
          diagram: {
            tables: [
              { name: 'guest', columns: [] },
              { name: 'guest', columns: [] },
            ],
            relationships: [],
          },
        },
      },
    });

    expect(
      checked.map(({ question, number, status }) => [
        question.id,
        number,
        status,
      ]),
    ).toEqual([
      ['a', 1, AnswerStatus.Unanswered],
      ['b', 2, AnswerStatus.Partial],
      ['c', 3, AnswerStatus.Complete],
      ['d', 4, AnswerStatus.Unfit],
    ]);
    expect(checked[0]?.answer).toEqual(pairs('', ''));
    expect(checked[3]?.problem?.message).toBe('มีตาราง guest ซ้ำ');
    expect(checked[2]?.problem).toBeUndefined();
  });
});
