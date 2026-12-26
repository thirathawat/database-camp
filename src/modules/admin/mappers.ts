import * as locales from 'modules/admin/locales';
import {
  ContentCollection,
  ExamKind,
  ExerciseKind,
  RefusalCode,
} from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** What one document of a collection is called. */
export const DOCUMENT_NAME_MAPPER: Record<ContentCollection, string> = {
  [ContentCollection.Topics]: locales.TOPIC,
  [ContentCollection.Lessons]: locales.LESSON,
  [ContentCollection.Exams]: locales.EXAM,
};

/** What an admin calls each kind of exercise. */
export const EXERCISE_KIND_MAPPER: Record<ExerciseKind, string> = {
  [ExerciseKind.MultipleChoice]: 'เลือกคำตอบ',
  [ExerciseKind.Matching]: 'จับคู่',
  [ExerciseKind.Completion]: 'เติมคำ',
  [ExerciseKind.Grouping]: 'จัดกลุ่ม',
  [ExerciseKind.FunctionalDependencies]: 'dependency',
  [ExerciseKind.Diagram]: 'แผนภาพ',
  [ExerciseKind.PeerReview]: 'ตรวจงานออกแบบ',
};

/** What each kind of exam is called. */
export const EXAM_KIND_MAPPER: Record<ExamKind, string> = {
  [ExamKind.Placement]: 'แบบทดสอบก่อนเรียน',
  [ExamKind.Topic]: 'แบบทดสอบท้ายหัวข้อ',
  [ExamKind.Final]: 'แบบทดสอบท้ายคอร์ส',
};

/** Refusals of any change; the others say `REFUSED`. */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AdminOnly]: locales.NOT_ADMIN,
    [RefusalCode.TooLarge]: locales.TOO_LARGE,
    [RefusalCode.NotFound]: locales.GONE,
    [RefusalCode.RevisionChanged]: locales.OUTDATED,
    [RefusalCode.ActivityIdTaken]: locales.ACTIVITY_ID_TAKEN,
    [RefusalCode.TopicInUse]: locales.TOPIC_IN_USE,
    [RefusalCode.OtherExamPublished]: locales.OTHER_EXAM_PUBLISHED,
    [RefusalCode.ExamWasPublished]: locales.EXAM_WAS_PUBLISHED,
  };
