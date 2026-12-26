import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';

describe('findTopicUse()', async () => {
  const { default: findTopicUse } = await import('.');

  const lesson = (topicId: string) => ({ content: { topicId } });
  const exam = ({
    kind = ExamKind.Topic,
    topicId = 'design',
    questionTopicId = '',
    isPublished = false,
  } = {}) => ({
    isPublished,
    content: { kind, topicId, questions: [{ topicId: questionTopicId }] },
  });
  const find = (
    lessons: ReturnType<typeof lesson>[],
    exams: ReturnType<typeof exam>[],
  ) => findTopicUse({ topicId: 'design', lessons, exams });

  it('should find nothing in what belongs to other topics', () => {
    expect(
      find([lesson('sql')], [exam({ topicId: 'sql', isPublished: true })]),
    ).toEqual({
      lessonCount: 0,
      examCount: 0,
      hasPublishedExam: false,
      hasDraftExam: false,
    });
  });

  it('should count lessons, exams and exams with a question of the topic', () => {
    expect(
      find(
        [lesson('design'), lesson('design'), lesson('sql')],
        [
          exam(),
          exam({
            kind: ExamKind.Placement,
            topicId: '',
            questionTopicId: 'design',
            isPublished: true,
          }),
        ],
      ),
    ).toEqual({
      lessonCount: 2,
      examCount: 2,
      hasPublishedExam: false,
      hasDraftExam: true,
    });
  });

  it('should tell that its own exam is published', () => {
    expect(find([], [exam({ isPublished: true })])).toEqual({
      lessonCount: 0,
      examCount: 1,
      hasPublishedExam: true,
      hasDraftExam: false,
    });
  });
});
