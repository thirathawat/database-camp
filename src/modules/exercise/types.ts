import type { ExerciseKind } from 'modules/api/constants';
import type { AnswerOf, ExerciseOf } from 'modules/api/types';
import type { AnswerStatus } from './constants';

export type Dependencies =
  AnswerOf<ExerciseKind.FunctionalDependencies>['dependencies'];
export type Dependency = Dependencies[number];

/** What the controls of one kind of exercise take. */
export interface KindAnswerProps<Kind extends ExerciseKind> {
  /** The id of the exercise's field. */
  id: string;
  exercise: ExerciseOf<Kind>;
  answer: AnswerOf<Kind>;
  onAnswerChange: (answer: AnswerOf<Kind>) => void;
}

/** A part of an answer that is empty, or that the server would refuse. */
export interface AnswerProblem {
  /** The control to move to, for `focusProblem`. */
  control: string;
  /** What is wrong, as a sentence for the learner. */
  message: string;
}

/** How far an answer is, and why it is not complete. */
export interface AnswerCheck {
  status: AnswerStatus;
  /** Those that the server would refuse come first. */
  problems: AnswerProblem[];
}

/** What the check of one kind of answer finds. */
export interface FoundProblems {
  /** What the server would refuse. */
  unfit: AnswerProblem[];
  /** What is not filled in yet. */
  empty: AnswerProblem[];
}
