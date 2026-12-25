import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';
import type { SubmitAttemptParams } from './types';

describe('submitAttempt()', async () => {
  const { default: submitAttempt } = await import('.');

  const attempt: SubmitAttemptParams = {
    examId: 'design-exam',
    attemptId: 'attempt-1',
    revision: 3,
    answers: [
      {
        questionId: 'entity',
        answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
      },
    ],
  };

  it.each(['responses/attempt.json', 'responses/attempt-placement.json'])(
    'should submit the answers and resolve with %s',
    async (sample) => {
      const readRequests = stubReply({
        body: readSample(sample),
      });

      const result = await submitAttempt(attempt);

      expect(result).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        {
          method: 'PUT',
          url: '/api/exams/design-exam/attempts/attempt-1',
          body: readSample('requests/submit-attempt.json'),
        },
      ]);
    },
  );

  it('should encode both IDs in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/attempt.json'),
    });

    await submitAttempt({ ...attempt, examId: 'a/b', attemptId: 'c?d' });

    expect(readRequests()[0]?.url).toBe('/api/exams/a%2Fb/attempts/c%3Fd');
  });
});
