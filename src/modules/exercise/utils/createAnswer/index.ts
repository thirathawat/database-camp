import { ExerciseKind } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import type { CreateAnswerParams } from './types';

/**
 * Makes the answer a learner begins with: the given parts, and the gaps when
 * the exercise shows them.
 *
 * @param params - The exercise and, for a peer review, the submission
 * @returns An answer of the exercise's kind
 *
 * @example
 * ```ts
 * createAnswer({ exercise: question.exercise })
 * ```
 */
export default function createAnswer({
  exercise,
  submissionId = '',
}: CreateAnswerParams): Answer {
  switch (exercise.kind) {
    case ExerciseKind.MultipleChoice:
      return { kind: exercise.kind, optionIds: [] };
    case ExerciseKind.Matching:
      return {
        kind: exercise.kind,
        pairs: exercise.lefts.map((left) => ({ left, right: '' })),
      };
    case ExerciseKind.Completion:
      return {
        kind: exercise.kind,
        blanks: exercise.blanks.map(({ id }) => ({ id, text: '' })),
      };
    case ExerciseKind.Grouping:
      return {
        kind: exercise.kind,
        items: exercise.items.map((item) => ({ item, group: '' })),
      };
    case ExerciseKind.FunctionalDependencies:
      return { kind: exercise.kind, dependencies: exercise.dependencies };
    case ExerciseKind.Diagram:
      return { kind: exercise.kind, diagram: exercise.start };
    case ExerciseKind.PeerReview:
      return { kind: exercise.kind, submissionId };
  }
}
