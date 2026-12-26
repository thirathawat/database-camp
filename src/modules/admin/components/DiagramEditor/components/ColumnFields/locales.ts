import { givenMark } from 'modules/admin/locales';

export const keyOf = (key: string, column: string): string =>
  `${key} ของ${column}`;
export const GIVEN = givenMark('');
