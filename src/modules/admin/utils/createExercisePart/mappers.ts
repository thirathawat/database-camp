import createId from 'common/utils/createId';
import { ExerciseKind } from 'modules/api/constants';
import type { ExercisePartCreators } from './types';

const createTable = () => ({
  name: '',
  columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
});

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
  [ExerciseKind.FunctionalDependencies]: () => ({
    determinants: [{ text: '', isGiven: false }],
    dependent: { text: '', isGiven: false },
  }),
  [ExerciseKind.Diagram]: createTable,
  [ExerciseKind.PeerReview]: () => ({
    id: createId(),
    diagram: { tables: [createTable()], relationships: [] },
  }),
};
