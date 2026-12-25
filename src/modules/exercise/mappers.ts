import { Cardinality } from 'modules/api/constants';

/** Plain names that say which table is on which side. */
export const CARDINALITY_LABEL_MAPPER: Record<Cardinality, string> = {
  [Cardinality.OneToOne]: 'หนึ่งต่อหนึ่ง',
  [Cardinality.OneToMany]: 'หนึ่งต่อหลาย (ตารางแรกเป็นฝั่งหนึ่ง)',
  [Cardinality.ManyToMany]: 'หลายต่อหลาย',
};
