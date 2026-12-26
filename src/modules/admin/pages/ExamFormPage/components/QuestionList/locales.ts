export const ORDER_NOTE = 'ลำดับใหม่มีผลเมื่อบันทึกแบบทดสอบ';
export const EMPTY = 'ยังไม่มีคำถาม';
export const ADD = 'เพิ่มคำถาม';
export const NO_PROMPT = 'คำถามที่ยังไม่มีข้อความ';
export const KIND_MISSING = 'ยังไม่เลือกชนิด';
export const TOPIC_MISSING = 'ยังไม่เลือกหัวข้อ';
export const withTopic = (kind: string, topic: string): string =>
  `${kind} · ${topic}`;
