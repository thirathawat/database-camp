import { ANSWER_RESULT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { AnswerResult } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { SubmitAnswerParams } from './types';

/**
 * Has the answer to an activity graded.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * const { isCorrect } = await submitAnswer({ activityId: 'choice', answer })
 * ```
 */
export default async function submitAnswer({
  activityId,
  answer,
}: SubmitAnswerParams): Promise<AnswerResult> {
  const publishReply = sessionChannel.bindPublisher();
  const result = await sendRequest({
    method: 'POST',
    path: `/activities/${encodeURIComponent(activityId)}/answers`,
    body: { answer },
    schema: ANSWER_RESULT_SCHEMA,
  });
  publishReply({
    kind: SessionChangeKind.AccountChanged,
    changes: { points: result.points },
  });
  return result;
}
