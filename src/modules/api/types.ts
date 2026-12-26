import type { InferOutput } from 'valibot';
import type {
  ACCOUNT_SCHEMA,
  ANSWER_RESULT_SCHEMA,
  ATTEMPT_SCHEMA,
  CONTENT_PROBLEM_SCHEMA,
  ContentCollection,
  COURSE_SCHEMA,
  DIAGRAM_SCHEMA,
  EXAM_DOCUMENT_SCHEMA,
  EXAM_SCHEMA,
  EXAMS_SCHEMA,
  EXERCISE_SCHEMA,
  ExerciseKind,
  Flaw,
  LEADERBOARD_SCHEMA,
  LESSON_DOCUMENT_SCHEMA,
  LESSON_SCHEMA,
  LocalProblemCode,
  NEXT_STEP_SCHEMA,
  OPENED_HINT_SCHEMA,
  PROFILE_SCHEMA,
  RefusalCode,
  SessionChangeKind,
  SessionStatus,
  SUBMISSION_SCHEMA,
  TOPIC_DOCUMENT_SCHEMA,
} from './constants';

/** Tables and how they relate. An empty text is a part that is not filled in. */
export type Diagram = InferOutput<typeof DIAGRAM_SCHEMA>;
export type Table = Diagram['tables'][number];
export type Column = Table['columns'][number];
export type Relationship = Diagram['relationships'][number];

/** What a learner is asked to do, without the solution. */
export type Exercise = InferOutput<typeof EXERCISE_SCHEMA>;

/** The exercise of one kind. */
export type ExerciseOf<Kind extends ExerciseKind> = Extract<
  Exercise,
  { kind: Kind }
>;

/** What a learner answers. An empty text is a part that is not filled in. */
export type Answer =
  | { kind: ExerciseKind.MultipleChoice; optionIds: string[] }
  | {
      kind: ExerciseKind.Matching;
      pairs: { left: string; right: string }[];
    }
  | { kind: ExerciseKind.Completion; blanks: { id: string; text: string }[] }
  | {
      kind: ExerciseKind.Grouping;
      items: { item: string; group: string }[];
    }
  | {
      kind: ExerciseKind.FunctionalDependencies;
      dependencies: { determinants: string[]; dependent: string }[];
    }
  | { kind: ExerciseKind.Diagram; diagram: Diagram }
  | {
      kind: ExerciseKind.PeerReview;
      submissionId: string;
      /** Absent until the learner chooses; empty says that there is none. */
      flaws?: Flaw[];
    };

/** The answer to an exercise of one kind. */
export type AnswerOf<Kind extends ExerciseKind> = Extract<
  Answer,
  { kind: Kind }
>;

/** One answered question of an exam. */
export interface AttemptAnswer {
  questionId: string;
  answer: Answer;
}

/** What every load takes. */
export interface LoadParams {
  signal?: AbortSignal;
}

/** The signed-in person. */
export type Account = InferOutput<typeof ACCOUNT_SCHEMA>;

export type SessionChange =
  | { kind: SessionChangeKind.SignedIn; account: Account }
  | {
      kind: SessionChangeKind.AccountChanged;
      changes: Partial<Pick<Account, 'name' | 'points'>>;
    }
  | { kind: SessionChangeKind.SignedOut }
  | { kind: SessionChangeKind.Ended };

/** Who is using the app. */
export type Session =
  | { status: SessionStatus.Loading }
  | { status: SessionStatus.Failed; retry: () => void; isRetrying: boolean }
  | {
      status: SessionStatus.SignedOut;
      /** The person signed out here, rather than the session having ended. */
      wasDeliberate: boolean;
    }
  | { status: SessionStatus.SignedIn; account: Account };

export type NextStep = InferOutput<typeof NEXT_STEP_SCHEMA>;

/** Topics and lessons in order, with the progress of the learner. */
export type Course = InferOutput<typeof COURSE_SCHEMA>;
export type CourseTopic = Course['topics'][number];
export type CourseLesson = CourseTopic['lessons'][number];

export type Lesson = InferOutput<typeof LESSON_SCHEMA>;
export type Activity = Lesson['activities'][number];
export type Hint = Activity['hints'][number];

export type AnswerResult = InferOutput<typeof ANSWER_RESULT_SCHEMA>;
export type OpenedHint = InferOutput<typeof OPENED_HINT_SCHEMA>;

/** A diagram to review. */
export type Submission = InferOutput<typeof SUBMISSION_SCHEMA>;

/** The exams that are published and every attempt of the learner. */
export type Exams = InferOutput<typeof EXAMS_SCHEMA>;
export type ExamSummary = Exams['exams'][number];
export type AttemptSummary = Exams['attempts'][number];

export type Exam = InferOutput<typeof EXAM_SCHEMA>;
export type Question = Exam['questions'][number];

/** One submitted exam and its result. */
export type Attempt = InferOutput<typeof ATTEMPT_SCHEMA>;

export type Profile = InferOutput<typeof PROFILE_SCHEMA>;
export type Leaderboard = InferOutput<typeof LEADERBOARD_SCHEMA>;

/** One document of each collection. */
export interface ContentDocuments {
  [ContentCollection.Topics]: InferOutput<typeof TOPIC_DOCUMENT_SCHEMA>;
  [ContentCollection.Lessons]: InferOutput<typeof LESSON_DOCUMENT_SCHEMA>;
  [ContentCollection.Exams]: InferOutput<typeof EXAM_DOCUMENT_SCHEMA>;
}

/** One part of the content of an admin that has to change. */
export type ContentProblem = InferOutput<typeof CONTENT_PROBLEM_SCHEMA>;

/** Something that went wrong, to be explained to the person. */
export interface Problem {
  code: RefusalCode | LocalProblemCode;
  /** The question of an exam that the problem is about. */
  questionId?: string;
  /** Why the content of an admin is not complete. */
  problems?: ContentProblem[];
}
