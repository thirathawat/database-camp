import type { ExerciseEditorProps } from 'modules/admin/components/ExerciseEditor/types';
import type { AuthoredExercise } from 'modules/admin/types';

export interface KindFieldsProps extends ExerciseEditorProps {
  value: AuthoredExercise;
}
