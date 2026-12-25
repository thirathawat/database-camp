import { Cardinality } from 'modules/api/constants';

/** Whether the first and the second table of a relationship are the many. */
export const IS_MANY_MAPPER: Record<Cardinality, boolean[]> = {
  [Cardinality.OneToOne]: [false, false],
  [Cardinality.OneToMany]: [false, true],
  [Cardinality.ManyToMany]: [true, true],
};
