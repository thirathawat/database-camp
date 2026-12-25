import { EXAM_SCHEMA } from 'modules/api/constants';
import type { Exam } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchExamParams } from './types';

/**
 * Loads an exam that is open to the learner.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchExam({ examId: 'design-exam', signal })
 * ```
 */
export default function fetchExam({
  examId,
  signal,
}: FetchExamParams): Promise<Exam> {
  return sendRequest({
    method: 'GET',
    path: `/exams/${encodeURIComponent(examId)}`,
    signal,
    schema: EXAM_SCHEMA,
  });
}
