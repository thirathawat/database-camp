import * as v from 'valibot';

/** Every reason the server can refuse a request, the last ones only of an admin. */
export enum RefusalCode {
  BadRequest = 'BAD_REQUEST',
  SignedOut = 'SIGNED_OUT',
  CredentialsWrong = 'CREDENTIALS_WRONG',
  CrossSite = 'CROSS_SITE',
  NotFound = 'NOT_FOUND',
  EmailTaken = 'EMAIL_TAKEN',
  HintChanged = 'HINT_CHANGED',
  HintOutOfOrder = 'HINT_OUT_OF_ORDER',
  HintUnaffordable = 'HINT_UNAFFORDABLE',
  ReviewClosed = 'REVIEW_CLOSED',
  SubmissionGone = 'SUBMISSION_GONE',
  ExamChanged = 'EXAM_CHANGED',
  ExamClosed = 'EXAM_CLOSED',
  AttemptIdTaken = 'ATTEMPT_ID_TAKEN',
  ResetLinkInvalid = 'RESET_LINK_INVALID',
  TooLarge = 'TOO_LARGE',
  NameInvalid = 'NAME_INVALID',
  EmailInvalid = 'EMAIL_INVALID',
  PasswordInvalid = 'PASSWORD_INVALID',
  AnswerUnfit = 'ANSWER_UNFIT',
  TooManySignIns = 'TOO_MANY_SIGN_INS',
  TooManyAttempts = 'TOO_MANY_ATTEMPTS',
  Unexpected = 'UNEXPECTED',
  AdminOnly = 'ADMIN_ONLY',
  RevisionChanged = 'REVISION_CHANGED',
  ActivityIdTaken = 'ACTIVITY_ID_TAKEN',
  OtherExamPublished = 'OTHER_EXAM_PUBLISHED',
  TopicInUse = 'TOPIC_IN_USE',
  ExamWasPublished = 'EXAM_WAS_PUBLISHED',
  ContentIncomplete = 'CONTENT_INCOMPLETE',
}

/** What is wrong with one part of the content that an admin sent. */
export enum ContentProblemCode {
  Missing = 'MISSING',
  Repeated = 'REPEATED',
  /** The text starts or ends with a space. */
  Padded = 'PADDED',
  /** It refers to something that does not exist. */
  Unknown = 'UNKNOWN',
  /** A given column has a key that the solution does not have. */
  WrongMark = 'WRONG_MARK',
  /** This kind of exam does not have the part. */
  Unused = 'UNUSED',
  /** The part can no longer change. */
  Locked = 'LOCKED',
  /** The address is not a full https address. */
  BadLink = 'BAD_LINK',
  TooSmall = 'TOO_SMALL',
  /** The list is too short to leave the learner a choice. */
  TooFew = 'TOO_FEW',
  /** The exercise has no right answer. */
  NoSolution = 'NO_SOLUTION',
  /** The exercise gives its whole solution. */
  NothingToDo = 'NOTHING_TO_DO',
  /** A newer server has a reason that this client does not know. */
  Unrecognized = 'UNRECOGNIZED',
}

/** What an admin writes, by its place in the API. */
export enum ContentCollection {
  Topics = 'topics',
  Lessons = 'lessons',
  Exams = 'exams',
}

/** Trouble this app notices without a refusal. */
export enum LocalProblemCode {
  /** The request may or may not have arrived. */
  NoReply = 'NO_REPLY',
  ReplyUnreadable = 'REPLY_UNREADABLE',
}

/** What a request learned about the signed-in person. */
export enum SessionChangeKind {
  SignedIn = 'signedIn',
  AccountChanged = 'accountChanged',
  SignedOut = 'signedOut',
  /** A request was refused because there is no session anymore. */
  Ended = 'ended',
}

export enum SessionStatus {
  Loading = 'loading',
  /** The account could not be loaded. */
  Failed = 'failed',
  SignedOut = 'signedOut',
  SignedIn = 'signedIn',
}

/** Where the loading of one resource stands. */
export enum ResourceStatus {
  Loading = 'loading',
  Failed = 'failed',
  NotFound = 'notFound',
  Ready = 'ready',
}

export enum ExerciseKind {
  MultipleChoice = 'MULTIPLE_CHOICE',
  Matching = 'MATCHING',
  Completion = 'COMPLETION',
  Grouping = 'GROUPING',
  FunctionalDependencies = 'FUNCTIONAL_DEPENDENCIES',
  Diagram = 'DIAGRAM',
  PeerReview = 'PEER_REVIEW',
}

export enum Cardinality {
  OneToOne = 'ONE_TO_ONE',
  OneToMany = 'ONE_TO_MANY',
  ManyToMany = 'MANY_TO_MANY',
}

/** What can be wrong with a diagram. */
export enum Flaw {
  MissingTable = 'MISSING_TABLE',
  ExtraTable = 'EXTRA_TABLE',
  MissingColumn = 'MISSING_COLUMN',
  ExtraColumn = 'EXTRA_COLUMN',
  WrongKey = 'WRONG_KEY',
  MissingRelationship = 'MISSING_RELATIONSHIP',
  ExtraRelationship = 'EXTRA_RELATIONSHIP',
  WrongCardinality = 'WRONG_CARDINALITY',
}

export enum ExamKind {
  Placement = 'PLACEMENT',
  Topic = 'TOPIC',
  Final = 'FINAL',
}

export enum NextStepKind {
  PlacementTest = 'PLACEMENT_TEST',
  Lesson = 'LESSON',
  Exam = 'EXAM',
  Profile = 'PROFILE',
}

export enum Role {
  Learner = 'learner',
  Admin = 'admin',
}

const COUNT_SCHEMA = v.pipe(v.number(), v.integer(), v.minValue(0));

const TIME_SCHEMA = v.pipe(v.string(), v.isoTimestamp());

const COLUMN_SCHEMA = v.object({
  name: v.string(),
  isPrimaryKey: v.boolean(),
  isForeignKey: v.boolean(),
});

const TABLE_SCHEMA = v.object({
  name: v.string(),
  columns: v.array(COLUMN_SCHEMA),
});

/** An empty text is a part that is not filled in. */
const RELATIONSHIP_SCHEMA = v.object({
  from: v.string(),
  to: v.string(),
  cardinality: v.union([v.enum(Cardinality), v.literal('')]),
});

export const DIAGRAM_SCHEMA = v.object({
  tables: v.array(TABLE_SCHEMA),
  relationships: v.array(RELATIONSHIP_SCHEMA),
});

export const EXERCISE_SCHEMA = v.variant('kind', [
  v.object({
    kind: v.literal(ExerciseKind.MultipleChoice),
    options: v.array(v.object({ id: v.string(), text: v.string() })),
    choosesSeveral: v.boolean(),
  }),
  v.object({
    kind: v.literal(ExerciseKind.Matching),
    lefts: v.array(v.string()),
    rights: v.array(v.string()),
  }),
  v.object({
    kind: v.literal(ExerciseKind.Completion),
    blanks: v.array(
      v.object({ id: v.string(), before: v.string(), after: v.string() }),
    ),
    wordBank: v.array(v.string()),
  }),
  v.object({
    kind: v.literal(ExerciseKind.Grouping),
    groups: v.array(v.string()),
    items: v.array(v.string()),
  }),
  v.object({
    kind: v.literal(ExerciseKind.FunctionalDependencies),
    dependencies: v.array(
      v.object({ determinants: v.array(v.string()), dependent: v.string() }),
    ),
    wordBank: v.array(v.string()),
    showsGaps: v.boolean(),
  }),
  v.object({
    kind: v.literal(ExerciseKind.Diagram),
    start: DIAGRAM_SCHEMA,
    tables: v.array(v.string()),
    columns: v.array(v.string()),
    showsGaps: v.boolean(),
  }),
  v.object({
    kind: v.literal(ExerciseKind.PeerReview),
    diagramActivityId: v.string(),
  }),
]);

export const ACCOUNT_SCHEMA = v.object({
  id: v.string(),
  name: v.string(),
  email: v.string(),
  role: v.enum(Role),
  points: COUNT_SCHEMA,
});

const NEXT_STEP_TARGET = { id: v.string(), title: v.string() };

export const NEXT_STEP_SCHEMA = v.variant('kind', [
  v.object({
    kind: v.literal(NextStepKind.PlacementTest),
    ...NEXT_STEP_TARGET,
  }),
  v.object({ kind: v.literal(NextStepKind.Lesson), ...NEXT_STEP_TARGET }),
  v.object({ kind: v.literal(NextStepKind.Exam), ...NEXT_STEP_TARGET }),
  v.object({ kind: v.literal(NextStepKind.Profile) }),
]);

export const COURSE_SCHEMA = v.object({
  topics: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      summary: v.string(),
      isRecommended: v.boolean(),
      lessons: v.array(
        v.object({
          id: v.string(),
          title: v.string(),
          activityCount: COUNT_SCHEMA,
          completedCount: COUNT_SCHEMA,
          hasVideo: v.boolean(),
        }),
      ),
      exam: v.optional(v.object({ id: v.string(), isPassed: v.boolean() })),
    }),
  ),
  nextStep: NEXT_STEP_SCHEMA,
});

export const LESSON_SCHEMA = v.object({
  id: v.string(),
  topicId: v.string(),
  topicTitle: v.string(),
  title: v.string(),
  text: v.string(),
  videoUrl: v.optional(v.string()),
  activities: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      story: v.string(),
      prompt: v.string(),
      points: COUNT_SCHEMA,
      isCompleted: v.boolean(),
      exercise: EXERCISE_SCHEMA,
      hints: v.array(
        v.object({
          id: v.string(),
          cost: COUNT_SCHEMA,
          /** Only of an open hint. */
          text: v.optional(v.string()),
        }),
      ),
    }),
  ),
});

export const ANSWER_RESULT_SCHEMA = v.object({
  isCorrect: v.boolean(),
  pointsEarned: COUNT_SCHEMA,
  points: COUNT_SCHEMA,
});

export const OPENED_HINT_SCHEMA = v.object({
  text: v.string(),
  points: COUNT_SCHEMA,
});

export const SUBMISSION_SCHEMA = v.object({
  id: v.string(),
  diagram: DIAGRAM_SCHEMA,
});

const ATTEMPT_SUMMARY_SCHEMA = v.object({
  id: v.string(),
  examId: v.string(),
  kind: v.enum(ExamKind),
  title: v.string(),
  submittedAt: TIME_SCHEMA,
  correctCount: COUNT_SCHEMA,
  questionCount: COUNT_SCHEMA,
  /** Absent for a placement test. */
  isPassed: v.optional(v.boolean()),
});

export const EXAMS_SCHEMA = v.object({
  exams: v.array(
    v.object({
      id: v.string(),
      kind: v.enum(ExamKind),
      topicId: v.optional(v.string()),
      title: v.string(),
      badgeName: v.optional(v.string()),
      questionCount: COUNT_SCHEMA,
      isOpen: v.boolean(),
      isPassed: v.boolean(),
    }),
  ),
  attempts: v.array(ATTEMPT_SUMMARY_SCHEMA),
});

export const EXAM_SCHEMA = v.object({
  id: v.string(),
  kind: v.enum(ExamKind),
  title: v.string(),
  instruction: v.string(),
  badgeName: v.optional(v.string()),
  revision: COUNT_SCHEMA,
  questions: v.array(
    v.object({
      id: v.string(),
      story: v.string(),
      prompt: v.string(),
      exercise: EXERCISE_SCHEMA,
    }),
  ),
});

export const ATTEMPT_SCHEMA = v.object({
  ...ATTEMPT_SUMMARY_SCHEMA.entries,
  topicId: v.optional(v.string()),
  badgeName: v.optional(v.string()),
  questions: v.array(
    v.object({
      id: v.string(),
      story: v.string(),
      prompt: v.string(),
      isCorrect: v.boolean(),
    }),
  ),
  recommendedTopics: v.array(v.object({ id: v.string(), title: v.string() })),
});

export const PROFILE_SCHEMA = v.object({
  id: v.string(),
  name: v.string(),
  points: COUNT_SCHEMA,
  /** Absent for an admin. */
  rank: v.optional(COUNT_SCHEMA),
  joinedAt: TIME_SCHEMA,
  badges: v.array(v.object({ examId: v.string(), name: v.string() })),
  topics: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      completedCount: COUNT_SCHEMA,
      activityCount: COUNT_SCHEMA,
    }),
  ),
});

const RANKED_LEARNER_SCHEMA = v.object({
  id: v.string(),
  name: v.string(),
  points: COUNT_SCHEMA,
  rank: COUNT_SCHEMA,
});

export const LEADERBOARD_SCHEMA = v.object({
  learners: v.array(RANKED_LEARNER_SCHEMA),
  /** Absent for an admin. */
  viewer: v.optional(RANKED_LEARNER_SCHEMA),
});

// NOTE: A save replaces the whole content, so what is not known here is kept.
const TOPIC_CONTENT_SCHEMA = v.looseObject({
  title: v.string(),
  summary: v.string(),
  position: v.number(),
});

export const TOPIC_DOCUMENT_SCHEMA = v.object({
  id: v.string(),
  /** Grows with every change. */
  revision: COUNT_SCHEMA,
  isPublished: v.boolean(),
  content: TOPIC_CONTENT_SCHEMA,
});

const AUTHORED_DIAGRAM_SCHEMA = v.looseObject({
  tables: v.array(
    v.looseObject({
      name: v.string(),
      columns: v.array(v.looseObject(COLUMN_SCHEMA.entries)),
    }),
  ),
  relationships: v.array(
    v.looseObject({
      ...RELATIONSHIP_SCHEMA.entries,
      /** Any text in a draft; only a complete diagram needs a known one. */
      cardinality: v.string(),
    }),
  ),
});

/** A column in a dependency; learners see a given one from the start. */
const TERM_SCHEMA = v.looseObject({ text: v.string(), isGiven: v.boolean() });

/** An exercise with its solution. */
const AUTHORED_EXERCISE_SCHEMA = v.variant('kind', [
  v.looseObject({
    kind: v.literal(ExerciseKind.MultipleChoice),
    options: v.array(
      v.looseObject({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
      }),
    ),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.Matching),
    pairs: v.array(v.looseObject({ left: v.string(), right: v.string() })),
    decoys: v.array(v.string()),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.Completion),
    blanks: v.array(
      v.looseObject({
        id: v.string(),
        before: v.string(),
        after: v.string(),
        text: v.string(),
      }),
    ),
    decoys: v.array(v.string()),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.Grouping),
    groups: v.array(
      v.looseObject({ name: v.string(), items: v.array(v.string()) }),
    ),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.FunctionalDependencies),
    dependencies: v.array(
      v.looseObject({
        determinants: v.array(TERM_SCHEMA),
        dependent: TERM_SCHEMA,
      }),
    ),
    decoys: v.array(v.string()),
    showsGaps: v.boolean(),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.Diagram),
    solution: AUTHORED_DIAGRAM_SCHEMA,
    /** The part of the solution that learners see from the start. */
    given: AUTHORED_DIAGRAM_SCHEMA,
    decoyTables: v.array(v.string()),
    decoyColumns: v.array(v.string()),
    showsGaps: v.boolean(),
  }),
  v.looseObject({
    kind: v.literal(ExerciseKind.PeerReview),
    diagramActivityId: v.string(),
    samples: v.array(
      v.looseObject({ id: v.string(), diagram: AUTHORED_DIAGRAM_SCHEMA }),
    ),
  }),
]);

const LESSON_CONTENT_SCHEMA = v.looseObject({
  topicId: v.string(),
  title: v.string(),
  text: v.string(),
  videoUrl: v.string(),
  position: v.number(),
  activities: v.array(
    v.looseObject({
      id: v.string(),
      title: v.string(),
      story: v.string(),
      prompt: v.string(),
      points: v.number(),
      /** Null in a draft that has none yet. */
      exercise: v.nullable(AUTHORED_EXERCISE_SCHEMA),
      hints: v.array(
        v.looseObject({ id: v.string(), text: v.string(), cost: v.number() }),
      ),
    }),
  ),
});

export const LESSON_DOCUMENT_SCHEMA = v.object({
  ...TOPIC_DOCUMENT_SCHEMA.entries,
  content: LESSON_CONTENT_SCHEMA,
});

const EXAM_CONTENT_SCHEMA = v.looseObject({
  /** Any text in a draft; only a complete exam needs an `ExamKind`. */
  kind: v.string(),
  /** Empty unless it is a topic exam. */
  topicId: v.string(),
  title: v.string(),
  instruction: v.string(),
  /** Its name is empty for a placement test, which gives none. */
  badge: v.looseObject({ name: v.string() }),
  questions: v.array(
    v.looseObject({
      id: v.string(),
      /** Empty unless it is in a placement test. */
      topicId: v.string(),
      story: v.string(),
      prompt: v.string(),
      /** Null in a draft that has none yet. */
      exercise: v.nullable(AUTHORED_EXERCISE_SCHEMA),
    }),
  ),
});

export const EXAM_DOCUMENT_SCHEMA = v.object({
  ...TOPIC_DOCUMENT_SCHEMA.entries,
  content: EXAM_CONTENT_SCHEMA,
});

/** One part of the content that has to change. */
export const CONTENT_PROBLEM_SCHEMA = v.object({
  /** Leads to the part, such as `activities[0].title`. */
  path: v.string(),
  code: v.fallback(v.enum(ContentProblemCode), ContentProblemCode.Unrecognized),
});

export const REFUSAL_SCHEMA = v.object({
  error: v.object({
    code: v.fallback(v.enum(RefusalCode), RefusalCode.Unexpected),
    /** The question of an exam that the refusal is about. */
    questionId: v.optional(v.string()),
    /** The parts of the content that an admin has to change. */
    problems: v.optional(v.array(CONTENT_PROBLEM_SCHEMA)),
  }),
});
