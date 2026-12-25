export const COLUMN_NAME_LABEL = ({
  table,
  position,
}: {
  table: string;
  position: number;
}): string => `${table}, ชื่อคอลัมน์ที่ ${position}`;
export const KEY_LABEL = ({
  table,
  column,
  key,
}: {
  table: string;
  column: string;
  key: string;
}): string => `${table}, ${column}, ${key}`;
export const REMOVE_COLUMN = ({
  table,
  column,
}: {
  table: string;
  column: string;
}): string => `ลบ${column} ของ ${table}`;
