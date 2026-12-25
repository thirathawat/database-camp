import { describe, expect, it, onTestFinished, vi } from 'vitest';
import {
  Cardinality,
  ExerciseKind,
  Flaw,
  SessionChangeKind,
} from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('submitAnswer()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: submitAnswer } = await import('.');

  it.each<[string, Answer]>([
    [
      'requests/answer-multiple-choice.json',
      { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
    ],
    [
      'requests/answer-matching.json',
      {
        kind: ExerciseKind.Matching,
        pairs: [
          { left: 'Relation', right: 'Table' },
          { left: 'Attribute', right: '' },
        ],
      },
    ],
    [
      'requests/answer-completion.json',
      {
        kind: ExerciseKind.Completion,
        blanks: [{ id: 'key', text: 'primary' }],
      },
    ],
    [
      'requests/answer-grouping.json',
      {
        kind: ExerciseKind.Grouping,
        items: [
          { item: 'Guest', group: 'Entity' },
          { item: 'Books', group: 'Relationship' },
        ],
      },
    ],
    [
      'requests/answer-functional-dependencies.json',
      {
        kind: ExerciseKind.FunctionalDependencies,
        dependencies: [
          { determinants: ['guest_id', 'stay_date'], dependent: 'room_id' },
        ],
      },
    ],
    [
      'requests/answer-diagram.json',
      {
        kind: ExerciseKind.Diagram,
        diagram: {
          tables: [
            {
              name: 'guest',
              columns: [
                { name: 'guest_id', isPrimaryKey: true, isForeignKey: false },
                {
                  name: 'first_name',
                  isPrimaryKey: false,
                  isForeignKey: false,
                },
              ],
            },
            {
              name: 'stay',
              columns: [
                { name: 'stay_id', isPrimaryKey: true, isForeignKey: false },
                { name: 'guest_id', isPrimaryKey: false, isForeignKey: true },
              ],
            },
          ],
          relationships: [
            { from: 'guest', to: 'stay', cardinality: Cardinality.OneToMany },
          ],
        },
      },
    ],
    [
      'requests/answer-peer-review.json',
      {
        kind: ExerciseKind.PeerReview,
        submissionId: 'submission-1',
        flaws: Object.values(Flaw),
      },
    ],
  ])('should send the answer of %s', async (sample, answer) => {
    const readRequests = stubReply({
      body: readSample('responses/answer-right.json'),
    });

    await submitAnswer({ activityId: 'choice', answer });

    expect(readRequests()).toStrictEqual([
      {
        method: 'POST',
        url: '/api/activities/choice/answers',
        body: readSample(sample),
      },
    ]);
  });

  it.each([
    'responses/answer-right.json',
    'responses/answer-right-again.json',
    'responses/answer-wrong.json',
  ])('should resolve with the result of %s', async (sample) => {
    stubReply({ body: readSample(sample) });

    const result = await submitAnswer({
      activityId: 'choice',
      answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
    });

    expect(result).toStrictEqual(readSample(sample));
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/answer-right.json'),
    });

    await submitAnswer({
      activityId: 'a/b?c',
      answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
    });

    expect(readRequests()[0]?.url).toBe('/api/activities/a%2Fb%3Fc/answers');
  });

  it('should pass the new points on to the session', async () => {
    stubReply({ body: readSample('responses/answer-right.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await submitAnswer({
      activityId: 'choice',
      answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
    });

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.AccountChanged,
      changes: { points: 40 },
    });
  });
});
