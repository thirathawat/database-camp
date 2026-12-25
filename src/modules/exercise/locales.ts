/** A table is called by its name, or by its place while it has none. */
export const TABLE_LABEL = ({
  name,
  position,
}: {
  name: string;
  position: number;
}): string => name || `ตารางที่ ${position}`;
export const COLUMN_LABEL = ({
  name,
  position,
}: {
  name: string;
  position: number;
}): string => (name ? `คอลัมน์ ${name}` : `คอลัมน์ที่ ${position}`);
export const BLANK_LABEL = (position: number): string => `ช่องว่างที่ ${position}`;
export const DEPENDENCY_LABEL = (position: number): string =>
  `dependency ที่ ${position}`;
export const DETERMINANT_LABEL = (position: number): string =>
  `ตัวกำหนดที่ ${position}`;
export const DEPENDENT_LABEL = 'คอลัมน์ที่ถูกกำหนด';
export const RELATIONSHIP_LABEL = (position: number): string =>
  `ความสัมพันธ์ที่ ${position}`;
export const FIRST_TABLE = 'ตารางแรก';
export const CARDINALITY = 'ชนิดความสัมพันธ์';
export const SECOND_TABLE = 'ตารางที่สอง';

export const NOTHING_CHOSEN = 'ยังไม่ได้เลือกคำตอบ';
export const OPTION_UNKNOWN = 'คำตอบมีตัวเลือกที่ไม่อยู่ในคำถามนี้';
export const OPTION_REPEATED = 'คำตอบเลือกตัวเลือกเดียวกันซ้ำ';
export const FLAW_REPEATED = 'คำตอบมีข้อผิดพลาดซ้ำ';
export const NO_FLAW = 'ไม่พบข้อผิดพลาด';
export const FLAWS_EMPTY = `ยังไม่ได้เลือกข้อผิดพลาดที่พบ หรือ "${NO_FLAW}"`;
export const PART_UNKNOWN = 'คำตอบมีส่วนที่ไม่อยู่ในคำถามนี้';
export const PART_EMPTY = (name: string): string =>
  `ยังไม่ได้เลือกคำตอบของ ${name}`;
export const PART_REPEATED = (name: string): string => `${name} มีคำตอบซ้ำ`;
export const TEXT_NOT_OFFERED = (name: string): string =>
  `${name} เลือกคำที่ไม่มีในรายการ`;

export const NO_DEPENDENCY = 'ยังไม่มี dependency';
export const DETERMINANT_EMPTY = ({
  dependency,
  determinant,
}: {
  dependency: string;
  determinant: string;
}): string => `${dependency} ยังไม่ได้เลือก${determinant}`;
export const DEPENDENT_EMPTY = (dependency: string): string =>
  `${dependency} ยังไม่ได้เลือก${DEPENDENT_LABEL}`;
export const NO_DETERMINANT = (dependency: string): string =>
  `${dependency} ยังไม่มีตัวกำหนด`;
export const DETERMINANT_REPEATED = ({
  dependency,
  text,
}: {
  dependency: string;
  text: string;
}): string => `${dependency} ใช้ตัวกำหนด ${text} ซ้ำ`;
export const DEPENDENCY_REPEATED = ({
  dependency,
  other,
}: {
  dependency: string;
  other: string;
}): string => `${dependency} ซ้ำกับ ${other}`;
export const DEPENDENCY_NOT_OFFERED = (dependency: string): string =>
  `${dependency} ใช้คำที่ไม่มีในรายการ`;

export const NO_TABLE = 'ยังไม่มีตาราง';
export const TABLE_NAME_EMPTY = (position: number): string =>
  `ยังไม่ได้เลือกชื่อของตารางที่ ${position}`;
export const COLUMN_NAME_EMPTY = ({
  table,
  position,
}: {
  table: string;
  position: number;
}): string => `${table} ยังไม่ได้เลือกชื่อคอลัมน์ที่ ${position}`;
export const RELATIONSHIP_PART_EMPTY = ({
  relationship,
  part,
}: {
  relationship: string;
  part: string;
}): string => `${relationship} ยังไม่ได้เลือก${part}`;
export const TABLE_REPEATED = (table: string): string => `มีตาราง ${table} ซ้ำ`;
export const TABLE_NOT_OFFERED = (table: string): string =>
  `ตาราง ${table} ไม่มีในรายการ`;
export const COLUMN_REPEATED = ({
  table,
  column,
}: {
  table: string;
  column: string;
}): string => `${table} มีคอลัมน์ ${column} ซ้ำ`;
export const COLUMN_NOT_OFFERED = ({
  table,
  column,
}: {
  table: string;
  column: string;
}): string => `${table} ใช้คอลัมน์ ${column} ซึ่งไม่มีในรายการ`;
export const TABLE_GONE = ({
  relationship,
  table,
}: {
  relationship: string;
  table: string;
}): string => `${relationship} ใช้ตาราง ${table} ซึ่งไม่มีในแผนภาพ`;
export const PAIR_REPEATED = ({
  relationship,
  earlier,
}: {
  relationship: string;
  earlier: string;
}): string => `${relationship} เชื่อมตารางคู่เดียวกับ${earlier}`;

export const NOTHING_ADDED = 'ยังไม่ได้เพิ่มหรือกำหนดอะไรในคำตอบ';
export const OTHER_KIND = 'คำตอบไม่ตรงกับชนิดของแบบฝึกหัด';
export const QUOTED = (text: string): string => `"${text}"`;

export const STORY = 'เรื่องราว';
export const CHOOSE = 'เลือก';
export const RELATIONSHIPS = 'ความสัมพันธ์';
