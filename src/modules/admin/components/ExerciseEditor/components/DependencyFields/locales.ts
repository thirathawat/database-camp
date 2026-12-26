import { givenMark } from 'modules/admin/locales';

export const DETERMINANT_GIVEN = givenMark('ตัวกำหนดนี้');
export const DEPENDENT_GIVEN = givenMark('คอลัมน์นี้');
export const addDeterminant = (dependency: string): string =>
  `เพิ่มตัวกำหนดใน ${dependency}`;
