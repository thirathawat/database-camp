import { ExerciseKind } from 'modules/api/constants';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { BLANK_LABEL, QUOTED } from 'modules/exercise/locales';
import type { FoundProblems } from 'modules/exercise/types';
import findDependencyProblems from 'modules/exercise/utils/findDependencyProblems';
import findDiagramProblems from 'modules/exercise/utils/findDiagramProblems';
import findFlawProblems from 'modules/exercise/utils/findFlawProblems';
import findOptionProblems from 'modules/exercise/utils/findOptionProblems';
import findSelectionProblems from 'modules/exercise/utils/findSelectionProblems';
import type { FindProblemsParams } from './types';

/**
 * Picks the check of the exercise's kind.
 *
 * @param params - The exercise and an answer
 * @returns What is wrong, or `undefined` for an answer of another kind
 */
export default function findProblems({
  exercise,
  answer,
}: FindProblemsParams): FoundProblems | undefined {
  if (
    exercise.kind === ExerciseKind.MultipleChoice &&
    answer.kind === ExerciseKind.MultipleChoice
  ) {
    return findOptionProblems({ exercise, optionIds: answer.optionIds });
  }
  if (
    exercise.kind === ExerciseKind.Matching &&
    answer.kind === ExerciseKind.Matching
  ) {
    return findSelectionProblems({
      parts: exercise.lefts.map((left, index) => ({
        key: left,
        control: CONTROL_KEY.item(index),
        name: QUOTED(left),
      })),
      offered: exercise.rights,
      chosen: answer.pairs.map(({ left, right }) => ({
        key: left,
        text: right,
      })),
    });
  }
  if (
    exercise.kind === ExerciseKind.Completion &&
    answer.kind === ExerciseKind.Completion
  ) {
    return findSelectionProblems({
      parts: exercise.blanks.map(({ id }, index) => ({
        key: id,
        control: CONTROL_KEY.blank(index),
        name: BLANK_LABEL(index + 1),
      })),
      offered: exercise.wordBank,
      chosen: answer.blanks.map(({ id, text }) => ({ key: id, text })),
    });
  }
  if (
    exercise.kind === ExerciseKind.Grouping &&
    answer.kind === ExerciseKind.Grouping
  ) {
    return findSelectionProblems({
      parts: exercise.items.map((item, index) => ({
        key: item,
        control: CONTROL_KEY.item(index),
        name: QUOTED(item),
      })),
      offered: exercise.groups,
      chosen: answer.items.map(({ item, group }) => ({
        key: item,
        text: group,
      })),
    });
  }
  if (
    exercise.kind === ExerciseKind.FunctionalDependencies &&
    answer.kind === ExerciseKind.FunctionalDependencies
  ) {
    const { dependencies } = answer;
    return findDependencyProblems({ exercise, dependencies });
  }
  if (
    exercise.kind === ExerciseKind.Diagram &&
    answer.kind === ExerciseKind.Diagram
  ) {
    return findDiagramProblems({ exercise, diagram: answer.diagram });
  }
  if (
    exercise.kind === ExerciseKind.PeerReview &&
    answer.kind === ExerciseKind.PeerReview
  ) {
    return findFlawProblems(answer.flaws);
  }
}
