import { ATTEMPT_SCHEMA } from 'modules/api/constants';
import type { Attempt } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { SubmitAttemptParams } from './types';

/**
 * Submits an exam. Sending the same attempt ID again resolves with the saved
 * result, so it is safe to repeat after a lost reply.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await submitAttempt({ examId, attemptId, revision: exam.revision, answers })
 * ```
 */
export default function submitAttempt({
  examId,
  attemptId,
  revision,
  answers,
}: SubmitAttemptParams): Promise<Attempt> {
  return sendRequest({
    method: 'PUT',
    path: `/exams/${encodeURIComponent(examId)}/attempts/${encodeURIComponent(attemptId)}`,
    body: { revision, answers },
    schema: ATTEMPT_SCHEMA,
  });
}
