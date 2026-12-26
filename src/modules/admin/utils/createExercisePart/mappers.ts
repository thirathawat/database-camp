import createId from 'common/utils/createId';
import { ExerciseKind } from 'modules/api/constants';
import type { ExercisePartCreators } from './types';

export const PART_CREATOR_MAPPER: ExercisePartCreators = {
  [ExerciseKind.MultipleChoice]: () => ({
    id: createId(),
    text: '',
    isCorrect: false,
  }),
  [ExerciseKind.Matching]: () => ({ left: '', right: '' }),
  [ExerciseKind.Completion]: () => ({
    id: createId(),
    before: '',
    text: '',
    after: '',
  }),
  [ExerciseKind.Grouping]: () => ({ name: '', items: [''] }),
};
