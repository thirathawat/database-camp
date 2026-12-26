import type { TopicUse } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';
import type { FindTopicUseParams } from './types';

/**
 * Finds what keeps a topic from being deleted.
 *
 * @example
 * ```ts
 * findTopicUse({ topicId: 'design', lessons, exams }).lessonCount
 * ```
 */
export default function findTopicUse({
  topicId,
  lessons,
  exams,
}: FindTopicUseParams): TopicUse {
  const isOfTopic = (part: { topicId: string }) => part.topicId === topicId;
  const ownExams = exams.filter(
    ({ content }) => content.kind === ExamKind.Topic && isOfTopic(content),
  );
  return {
    lessonCount: lessons.filter(({ content }) => isOfTopic(content)).length,
    examCount: exams.filter(
      ({ content }) => isOfTopic(content) || content.questions.some(isOfTopic),
    ).length,
    hasPublishedExam: ownExams.some(({ isPublished }) => isPublished),
    hasDraftExam: ownExams.some(({ isPublished }) => !isPublished),
  };
}
