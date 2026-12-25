import type { ExerciseFieldProps } from 'modules/exercise/components/ExerciseField/types';

export type KindFieldProps = Omit<ExerciseFieldProps, 'disabled' | 'className'>;
