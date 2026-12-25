import * as v from 'valibot';
import { DIAGRAM_SCHEMA, ExerciseKind } from 'modules/api/constants';
import type { Answer, AnswerOf } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';
import { ExamSessionStorageKey } from 'modules/exam/keys';
import type { ExamDraft } from 'modules/exam/types';

export const PREFIX = `${ExamSessionStorageKey.Draft}:`;

// A kind without its schema here would cost a learner the whole draft. Exams
// hold no peer review.
const ANSWER_SCHEMAS = {
  [ExerciseKind.MultipleChoice]: v.object({
    kind: v.literal(ExerciseKind.MultipleChoice),
    optionIds: v.array(v.string()),
  }),
  [ExerciseKind.Matching]: v.object({
    kind: v.literal(ExerciseKind.Matching),
    pairs: v.array(v.object({ left: v.string(), right: v.string() })),
  }),
  [ExerciseKind.Completion]: v.object({
    kind: v.literal(ExerciseKind.Completion),
    blanks: v.array(v.object({ id: v.string(), text: v.string() })),
  }),
  [ExerciseKind.Grouping]: v.object({
    kind: v.literal(ExerciseKind.Grouping),
    items: v.array(v.object({ item: v.string(), group: v.string() })),
  }),
  [ExerciseKind.FunctionalDependencies]: v.object({
    kind: v.literal(ExerciseKind.FunctionalDependencies),
    dependencies: v.array(
      v.object({ determinants: v.array(v.string()), dependent: v.string() }),
    ),
  }),
  [ExerciseKind.Diagram]: v.object({
    kind: v.literal(ExerciseKind.Diagram),
    diagram: DIAGRAM_SCHEMA,
  }),
} satisfies {
  [Kind in Exclude<ExerciseKind, ExerciseKind.PeerReview>]: v.GenericSchema<
    unknown,
    AnswerOf<Kind>
  >;
};

const ANSWER_SCHEMA: v.GenericSchema<unknown, Answer> = v.variant(
  'kind',
  Object.values(ANSWER_SCHEMAS),
);

export const DRAFT_SCHEMA: v.GenericSchema<unknown, ExamDraft> = v.object({
  revision: v.number(),
  place: v.variant('stage', [
    v.object({ stage: v.literal(ExamStage.Intro) }),
    v.object({
      stage: v.literal(ExamStage.Question),
      questionId: v.string(),
    }),
    v.object({ stage: v.literal(ExamStage.Review) }),
  ]),
  answers: v.record(v.string(), ANSWER_SCHEMA),
  attemptId: v.optional(v.string()),
});
