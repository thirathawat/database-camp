import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseCreators } from './types';

export const EXERCISE_CREATOR_MAPPER: ExerciseCreators = {
  [ExerciseKind.MultipleChoice]: () => ({
    kind: ExerciseKind.MultipleChoice,
    options: [
      createExercisePart(ExerciseKind.MultipleChoice),
      createExercisePart(ExerciseKind.MultipleChoice),
    ],
  }),
  [ExerciseKind.Matching]: () => ({
    kind: ExerciseKind.Matching,
    pairs: [createExercisePart(ExerciseKind.Matching)],
    decoys: [],
  }),
  [ExerciseKind.Completion]: () => ({
    kind: ExerciseKind.Completion,
    blanks: [createExercisePart(ExerciseKind.Completion)],
    decoys: [],
  }),
  [ExerciseKind.Grouping]: () => ({
    kind: ExerciseKind.Grouping,
    groups: [
      createExercisePart(ExerciseKind.Grouping),
      createExercisePart(ExerciseKind.Grouping),
    ],
  }),
  [ExerciseKind.FunctionalDependencies]: () => ({
    kind: ExerciseKind.FunctionalDependencies,
    dependencies: [createExercisePart(ExerciseKind.FunctionalDependencies)],
    decoys: [],
    showsGaps: true,
  }),
  [ExerciseKind.Diagram]: () => ({
    kind: ExerciseKind.Diagram,
    solution: {
      tables: [createExercisePart(ExerciseKind.Diagram)],
      relationships: [],
    },
    given: { tables: [], relationships: [] },
    decoyTables: [],
    decoyColumns: [],
    showsGaps: true,
  }),
  [ExerciseKind.PeerReview]: () => ({
    kind: ExerciseKind.PeerReview,
    diagramActivityId: '',
    samples: [createExercisePart(ExerciseKind.PeerReview)],
  }),
};
