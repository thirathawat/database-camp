import type { AuthoredDiagram, AuthoredExerciseOf } from 'modules/admin/types';
import type { ExerciseKind } from 'modules/api/constants';

/** The part that an exercise of each kind is a list of. */
export interface ExerciseParts {
  [ExerciseKind.MultipleChoice]: AuthoredExerciseOf<ExerciseKind.MultipleChoice>['options'][number];
  [ExerciseKind.Matching]: AuthoredExerciseOf<ExerciseKind.Matching>['pairs'][number];
  [ExerciseKind.Completion]: AuthoredExerciseOf<ExerciseKind.Completion>['blanks'][number];
  [ExerciseKind.Grouping]: AuthoredExerciseOf<ExerciseKind.Grouping>['groups'][number];
  [ExerciseKind.FunctionalDependencies]: AuthoredExerciseOf<ExerciseKind.FunctionalDependencies>['dependencies'][number];
  [ExerciseKind.Diagram]: AuthoredDiagram['tables'][number];
  [ExerciseKind.PeerReview]: AuthoredExerciseOf<ExerciseKind.PeerReview>['samples'][number];
}

export type ExercisePartCreators = {
  [Kind in keyof ExerciseParts]: () => ExerciseParts[Kind];
};
