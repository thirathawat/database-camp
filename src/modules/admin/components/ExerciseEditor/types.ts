import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { AuthoredExercise, ErrorOf } from 'modules/admin/types';
import type { ExerciseParts } from 'modules/admin/utils/createExercisePart/types';

export interface ExerciseEditorProps {
  /** The path of the exercise within the document. */
  path: string;
  /** Null until a kind is chosen. */
  value: AuthoredExercise | null;
  onChange: (value: AuthoredExercise) => void;
  errorOf: ErrorOf;
}

/** Props of the fields of one part of an exercise. */
export interface ExercisePartFieldsProps<
  Kind extends keyof ExerciseParts,
> extends PartFieldsProps<ExerciseParts[Kind]> {
  errorOf: ErrorOf;
}
