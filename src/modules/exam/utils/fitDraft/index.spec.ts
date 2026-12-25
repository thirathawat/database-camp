import { describe, expect, it } from 'vitest';
import { Cardinality, ExerciseKind } from 'modules/api/constants';
import type { Question } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';

describe('fitDraft()', async () => {
  const { default: fitDraft } = await import('.');

  const choose: Question = {
    id: 'entity',
    story: '',
    prompt: 'Which?',
    exercise: {
      kind: ExerciseKind.MultipleChoice,
      options: [{ id: 'a', text: 'Guest' }],
      choosesSeveral: false,
    },
  };
  const match: Question = {
    id: 'terms',
    story: '',
    prompt: 'Pair.',
    exercise: {
      kind: ExerciseKind.Matching,
      lefts: ['Attribute'],
      rights: ['Column'],
    },
  };
  const questions = [choose, match];

  it('should begin before the exam when there is no draft', () => {
    expect(fitDraft({ questions, revision: 3 })).toEqual({
      revision: 3,
      place: { stage: ExamStage.Intro },
      answers: {},
    });
  });

  it('should keep the place, the attempt ID and the parts that fit', () => {
    const fitted = fitDraft({
      questions,
      revision: 3,
      draft: {
        revision: 2,
        place: { stage: ExamStage.Question, questionId: 'terms' },
        attemptId: 'attempt-9',
        answers: {
          entity: {
            kind: ExerciseKind.MultipleChoice,
            optionIds: ['a', 'gone'],
          },
          terms: {
            kind: ExerciseKind.Matching,
            pairs: [{ left: 'Attribute', right: 'Row' }],
          },
        },
      },
    });

    expect(fitted).toEqual({
      revision: 3,
      place: { stage: ExamStage.Question, questionId: 'terms' },
      attemptId: 'attempt-9',
      answers: {
        entity: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
        terms: {
          kind: ExerciseKind.Matching,
          pairs: [{ left: 'Attribute', right: '' }],
        },
      },
    });
  });

  it('should drop answers to questions that are gone', () => {
    const { answers } = fitDraft({
      questions: [match],
      revision: 3,
      draft: {
        revision: 2,
        place: { stage: ExamStage.Review },
        answers: {
          entity: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
        },
      },
    });

    expect(answers).toEqual({});
  });

  it('should go to the first question when the current one is gone', () => {
    const { place } = fitDraft({
      questions,
      revision: 3,
      draft: {
        revision: 2,
        place: { stage: ExamStage.Question, questionId: 'gone' },
        answers: {},
      },
    });

    expect(place).toEqual({
      stage: ExamStage.Question,
      questionId: 'entity',
    });
  });

  it('should keep every answer as it is at the same revision', () => {
    const draw: Question = {
      id: 'draw',
      story: '',
      prompt: 'Draw.',
      exercise: {
        kind: ExerciseKind.Diagram,
        start: { tables: [], relationships: [] },
        tables: ['guest', 'room'],
        columns: [],
        showsGaps: false,
      },
    };
    const draft = {
      revision: 3,
      place: { stage: ExamStage.Question, questionId: 'draw' } as const,
      answers: {
        draw: {
          kind: ExerciseKind.Diagram as const,
          diagram: {
            tables: [{ name: 'guest', columns: [] }],
            relationships: [
              {
                from: 'guest',
                to: 'room',
                cardinality: Cardinality.OneToMany,
              },
            ],
          },
        },
      },
    };

    const fitted = fitDraft({ questions: [draw], revision: 3, draft });

    expect(fitted).toEqual(draft);
  });
});
