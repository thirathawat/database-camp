export const ORDER_NOTE = 'ลำดับใหม่มีผลเมื่อบันทึกบทเรียน';
export const EMPTY = 'ยังไม่มีกิจกรรม';
export const ADD = 'เพิ่มกิจกรรม';
const KIND_MISSING = 'ยังไม่เลือกชนิด';
export const detail = (kind: string | undefined, points: number): string =>
  `${kind ?? KIND_MISSING} · ${Number.isNaN(points) ? '–' : points} แต้ม`;
