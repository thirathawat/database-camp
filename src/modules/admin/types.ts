import type { UnsendableCode } from 'modules/admin/constants';
import type {
  ContentCollection,
  ContentProblemCode,
  ExerciseKind,
} from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export type TopicDocument = ContentDocuments[ContentCollection.Topics];
export type TopicContent = TopicDocument['content'];

export type LessonDocument = ContentDocuments[ContentCollection.Lessons];
export type LessonContent = LessonDocument['content'];
export type LessonActivity = LessonContent['activities'][number];
export type LessonHint = LessonActivity['hints'][number];

export type ExamDocument = ContentDocuments[ContentCollection.Exams];
export type ExamContent = ExamDocument['content'];
export type ExamQuestion = ExamContent['questions'][number];

/** An exercise with its solution. */
export type AuthoredExercise = NonNullable<LessonActivity['exercise']>;
export type AuthoredExerciseOf<Kind extends ExerciseKind> = Extract<
  AuthoredExercise,
  { kind: Kind }
>;

/** Tables and how they relate, as an admin writes them. */
export type AuthoredDiagram =
  AuthoredExerciseOf<ExerciseKind.Diagram>['solution'];

/** Props of the fields of one kind of exercise. */
export interface ExerciseFieldsProps<Kind extends ExerciseKind> {
  /** The path of the exercise within the document. */
  path: string;
  value: AuthoredExerciseOf<Kind>;
  onChange: (value: AuthoredExerciseOf<Kind>) => void;
  errorOf: ErrorOf;
}

/** What decides the place of a topic or lesson in its list. */
export interface PositionedDocument {
  id: string;
  content: { title: string; position: number };
}

/** One part of a draft that has to change. */
export interface PartProblem {
  /** Leads to the part, such as `activities[0].title`. */
  path: string;
  code: ContentProblemCode | UnsendableCode;
}

/** What to show beside the field with a path, if something is wrong there. */
export type ErrorOf = (path: string) => string | undefined;

/** The `name` of each field of a topic that can hold a mistake. */
export type TopicField = 'title' | 'position';

/** What a page passes on when a change leads back to the list. */
export interface ContentPageState {
  notice: string;
}

/** What refers to a topic, with drafts. */
export interface TopicUse {
  lessonCount: number;
  /** Also exams with a question of the topic. */
  examCount: number;
  /** Its own exam is published, so both have to stay. */
  hasPublishedExam: boolean;
  /** Its own exam is a draft, which may have been published before. */
  hasDraftExam: boolean;
}
