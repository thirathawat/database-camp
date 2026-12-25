import { ExerciseKind } from 'modules/api/constants';
import CompletionField from 'modules/exercise/components/CompletionField';
import DependenciesField from 'modules/exercise/components/DependenciesField';
import DiagramField from 'modules/exercise/components/DiagramField';
import GroupingField from 'modules/exercise/components/GroupingField';
import MatchingField from 'modules/exercise/components/MatchingField';
import OptionsField from 'modules/exercise/components/OptionsField';
import PeerReviewField from 'modules/exercise/components/PeerReviewField';
import type { KindFieldProps } from './types';

/** Gives each kind of exercise its controls and its part of the answer. */
export default function KindField({
  id,
  exercise,
  answer,
  onAnswerChange,
  submission,
}: KindFieldProps) {
  if (
    exercise.kind === ExerciseKind.MultipleChoice &&
    answer.kind === exercise.kind
  ) {
    return (
      <OptionsField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (
    exercise.kind === ExerciseKind.Matching &&
    answer.kind === exercise.kind
  ) {
    return (
      <MatchingField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (
    exercise.kind === ExerciseKind.Grouping &&
    answer.kind === exercise.kind
  ) {
    return (
      <GroupingField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (
    exercise.kind === ExerciseKind.Completion &&
    answer.kind === exercise.kind
  ) {
    return (
      <CompletionField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (
    exercise.kind === ExerciseKind.FunctionalDependencies &&
    answer.kind === exercise.kind
  ) {
    return (
      <DependenciesField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (exercise.kind === ExerciseKind.Diagram && answer.kind === exercise.kind) {
    return (
      <DiagramField
        id={id}
        exercise={exercise}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  if (
    exercise.kind === ExerciseKind.PeerReview &&
    answer.kind === exercise.kind
  ) {
    return (
      <PeerReviewField
        id={id}
        submission={submission}
        answer={answer}
        onAnswerChange={onAnswerChange}
      />
    );
  }
  return null;
}
