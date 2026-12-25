import { ExerciseKind } from 'modules/api/constants';
import type { Exercise } from 'modules/api/types';

/** Part of the client, so that trying it needs no account and no request. */
export const TRIAL_EXERCISE: Exercise = {
  kind: ExerciseKind.MultipleChoice,
  options: ['first_name', 'guest_id', 'phone'].map((column) => ({
    id: column,
    text: column,
  })),
  choosesSeveral: false,
};

export const SOLUTION_OPTION_ID = 'guest_id';
