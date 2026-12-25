import { ExerciseKind } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import createAnswer from 'modules/exercise/utils/createAnswer';
import fitDependencies from 'modules/exercise/utils/fitDependencies';
import fitDiagram from 'modules/exercise/utils/fitDiagram';
import fitText from 'modules/exercise/utils/fitText';
import type { FitAnswerParams } from './types';

/**
 * Fits an old answer to a changed exercise. Choices that are still offered stay.
 * Dependencies and diagrams stay only while they have the given parts in their
 * places; otherwise that question starts over. With gaps shown, it also starts
 * over when the number of gaps in one of its lists changed.
 *
 * @param params - The new exercise and the old answer
 * @returns An answer of the exercise's kind. It can still hold repeats that the
 *   learner made, so check it before sending
 *
 * @example
 * ```ts
 * const answer = fitAnswer({ exercise: newActivity.exercise, answer })
 * ```
 */
export default function fitAnswer({
  exercise,
  answer,
}: FitAnswerParams): Answer {
  if (
    exercise.kind === ExerciseKind.MultipleChoice &&
    answer.kind === ExerciseKind.MultipleChoice
  ) {
    const offered = exercise.options.map((option) => option.id);
    const kept = answer.optionIds.filter((id) => offered.includes(id));
    const isTooMany = !exercise.choosesSeveral && kept.length > 1;
    return { kind: exercise.kind, optionIds: isTooMany ? [] : kept };
  }
  if (
    exercise.kind === ExerciseKind.Matching &&
    answer.kind === ExerciseKind.Matching
  ) {
    const pairs = exercise.lefts.map((left) => {
      const old = answer.pairs.find((pair) => pair.left === left);
      const offered = exercise.rights;
      return { left, right: fitText({ text: old?.right, offered }) };
    });
    return { kind: exercise.kind, pairs };
  }
  if (
    exercise.kind === ExerciseKind.Completion &&
    answer.kind === ExerciseKind.Completion
  ) {
    const blanks = exercise.blanks.map(({ id }) => {
      const old = answer.blanks.find((blank) => blank.id === id);
      const offered = exercise.wordBank;
      return { id, text: fitText({ text: old?.text, offered }) };
    });
    return { kind: exercise.kind, blanks };
  }
  if (
    exercise.kind === ExerciseKind.Grouping &&
    answer.kind === ExerciseKind.Grouping
  ) {
    const items = exercise.items.map((item) => {
      const old = answer.items.find((placed) => placed.item === item);
      const offered = exercise.groups;
      return { item, group: fitText({ text: old?.group, offered }) };
    });
    return { kind: exercise.kind, items };
  }
  if (
    exercise.kind === ExerciseKind.FunctionalDependencies &&
    answer.kind === ExerciseKind.FunctionalDependencies
  ) {
    const old = answer.dependencies;
    const dependencies = fitDependencies({ exercise, dependencies: old });
    if (dependencies) {
      return { kind: exercise.kind, dependencies };
    }
  }
  if (
    exercise.kind === ExerciseKind.Diagram &&
    answer.kind === ExerciseKind.Diagram
  ) {
    const diagram = fitDiagram({ exercise, diagram: answer.diagram });
    if (diagram) {
      return { kind: exercise.kind, diagram };
    }
  }
  if (
    exercise.kind === ExerciseKind.PeerReview &&
    answer.kind === ExerciseKind.PeerReview
  ) {
    return answer;
  }
  return createAnswer({ exercise });
}
