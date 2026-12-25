import type { Answer, Exercise, Submission } from 'modules/api/types';

export interface ExerciseFieldProps {
  /** Begins the ids of the controls; `focusProblem` takes the same one. */
  id: string;
  exercise: Exercise;
  /** Of the exercise's kind; see `createAnswer` and `fitAnswer`. */
  answer: Answer;
  onAnswerChange: (answer: Answer) => void;
  /** The diagram under review; only a peer review has one. */
  submission?: Submission;
  /** While the answer is being sent, or when it can only be read. */
  disabled?: boolean;
  /** Where the parent places it. */
  className?: string;
}
