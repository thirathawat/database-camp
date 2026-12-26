import { useState } from 'react';
import { ExerciseKind } from 'modules/api/constants';
import type { Exercise } from 'modules/api/types';
import type { UseRefusedAnswerReturn } from './types';

const isPeerReview = (exercise: Exercise) =>
  exercise.kind === ExerciseKind.PeerReview;

/**
 * Keeps what a refused answer was for, until the learner starts on another: a
 * peer review has a form of its own, so a change to or from it takes away the
 * form that told of the refusal. `exercise` is the one on screen; a reload can
 * bring another.
 *
 * @example
 * ```ts
 * const { isRefusedFormGone, rememberRefusal } = useRefusedAnswer(exercise)
 * ```
 */
export default function useRefusedAnswer(
  exercise: Exercise,
): UseRefusedAnswerReturn {
  const [refusedExercise, setRefusedExercise] = useState<Exercise>();
  const isRefusedFormGone =
    refusedExercise !== undefined &&
    isPeerReview(refusedExercise) !== isPeerReview(exercise);
  const forgetRefusal = () => setRefusedExercise(undefined);
  const handleNewAnswer = () => {
    // NOTE: On the refused form itself, still loading, the learner is not told yet.
    if (exercise !== refusedExercise) {
      forgetRefusal();
    }
  };

  return {
    isRefusedFormGone,
    rememberRefusal: () => setRefusedExercise(exercise),
    forgetRefusal,
    handleNewAnswer,
  };
}
