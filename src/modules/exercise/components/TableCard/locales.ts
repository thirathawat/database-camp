export const TABLE_NAME_LABEL = (position: number): string =>
  `ชื่อตารางที่ ${position}`;
export const ADD_COLUMN = 'เพิ่มคอลัมน์';
export const ADD_COLUMN_TO = (table: string): string =>
  `${ADD_COLUMN}ใน ${table}`;
export const REMOVE_TABLE = 'ลบตาราง';
export const REMOVE_TABLE_NAMED = ({
  name,
  position,
}: {
  name: string;
  position: number;
}): string =>
  name ? `${REMOVE_TABLE} ${name}` : `${REMOVE_TABLE}ที่ ${position}`;
