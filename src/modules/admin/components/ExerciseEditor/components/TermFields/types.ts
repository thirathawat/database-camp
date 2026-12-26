import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf } from 'modules/admin/types';
import type { ExerciseParts } from 'modules/admin/utils/createExercisePart/types';
import type { ExerciseKind } from 'modules/api/constants';

export type Term =
  ExerciseParts[ExerciseKind.FunctionalDependencies]['dependent'];

export interface TermFieldsProps extends PartFieldsProps<Term> {
  /** What learners see from the start when it is checked. */
  givenLabel: string;
  errorOf: ErrorOf;
}
