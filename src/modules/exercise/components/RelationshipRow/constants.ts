import { Cardinality } from 'modules/api/constants';
import { CARDINALITY_LABEL_MAPPER } from 'modules/exercise/mappers';

export const CARDINALITY_OPTIONS = Object.values(Cardinality).map((value) => ({
  value,
  label: CARDINALITY_LABEL_MAPPER[value],
}));
