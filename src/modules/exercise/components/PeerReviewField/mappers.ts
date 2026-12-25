import { Flaw } from 'modules/api/constants';

export const FLAW_LABEL_MAPPER: Record<Flaw, string> = {
  [Flaw.MissingTable]: 'ขาดตาราง',
  [Flaw.ExtraTable]: 'มีตารางเกิน',
  [Flaw.MissingColumn]: 'ขาดคอลัมน์',
  [Flaw.ExtraColumn]: 'มีคอลัมน์เกิน',
  [Flaw.WrongKey]: 'กำหนดคีย์ผิด',
  [Flaw.MissingRelationship]: 'ขาดความสัมพันธ์',
  [Flaw.ExtraRelationship]: 'มีความสัมพันธ์เกิน',
  [Flaw.WrongCardinality]: 'กำหนดชนิดของความสัมพันธ์ผิด',
};
