export const TITLE = 'กิจกรรม';
export const LOADING_FAILED = 'โหลดกิจกรรมไม่สำเร็จ';
export const ACTIVITY_NOT_FOUND = 'ไม่มีกิจกรรมนี้ หรือปิดไปแล้ว';
export const ANSWER_NOT_COUNTED = 'คำตอบที่ส่งยังไม่ได้นับผล';
export const RELOADING_FAILED = 'โหลดแบบฝึกหัดใหม่ไม่สำเร็จ';
export const QUESTION = 'คำถาม';

export const SEND_ANSWER = 'ส่งคำตอบ';
export const SENDING = 'กำลังส่ง';
export const WAITING_FOR_HINT = 'รอเปิดคำใบ้';
export const WRONG = 'ยังไม่ถูก ลองแก้แล้วส่งใหม่ได้ ไม่เสียแต้ม';
export const right = (pointsEarned: number): string =>
  pointsEarned > 0 ? `ถูกต้อง ได้ ${pointsEarned} แต้ม` : 'ถูกต้อง กิจกรรมนี้ให้แต้มไปแล้ว';
export const NOT_SENT = 'คำตอบอาจไปไม่ถึงระบบ ส่งอีกครั้งได้อย่างปลอดภัย';
export const EXERCISE_CHANGED =
  'แบบฝึกหัดนี้ถูกแก้ไข คำตอบครั้งนี้จึงไม่ถูกนับ ตรวจคำตอบแล้วส่งใหม่';

export const OWN_DIAGRAM_FIRST = 'ต้องส่งแผนภาพของตัวเองก่อน จึงจะตรวจแผนภาพได้';
export const GO_TO_OWN_DIAGRAM = 'ไปทำกิจกรรมแผนภาพ';
export const DIAGRAM_FAILED = 'โหลดแผนภาพที่จะตรวจไม่สำเร็จ';
export const NEW_DIAGRAM_FAILED = 'โหลดแผนภาพใหม่ไม่สำเร็จ';
export const REVIEW_CHANGED = 'แบบฝึกหัดนี้เปลี่ยนไปหรือปิดไปแล้ว';
export const DIAGRAM_GONE = 'แผนภาพที่ตรวจไม่มีแล้ว คำตอบนี้จึงไม่ถูกนับ';
export const ANOTHER_DIAGRAM = 'แผนภาพเดิมไม่มีแล้ว นี่คือแผนภาพใหม่';

export const HINTS = 'คำใบ้';
export const hintName = (number: number): string => `คำใบ้ที่ ${number}`;
export const openHintName = (number: number): string => `เปิดคำใบ้ที่ ${number}`;
export const retryHint = (number: number): string =>
  `ลองเปิดคำใบ้ที่ ${number} อีกครั้ง`;
export const OPENING = 'กำลังเปิด';
export const WAITING_FOR_ANSWER = 'รอส่งคำตอบ';
export const FREE_HINT = 'เปิดได้โดยไม่ใช้แต้ม';
export const hintCost = ({
  cost,
  points,
}: {
  cost: number;
  points: number;
}): string => `ใช้ ${cost} แต้ม ตอนนี้มี ${points} แต้ม`;
export const NOT_ENOUGH = 'แต้มไม่พอ';
export const lockedHint = ({
  cost,
  number,
}: {
  cost: number;
  number: number;
}): string => {
  const rule = `ต้องเปิดคำใบ้ที่ ${number - 1} ก่อน`;
  return cost > 0 ? `ใช้ ${cost} แต้ม ${rule}` : rule;
};
export const confirmHint = ({
  cost,
  remaining,
}: {
  cost: number;
  remaining: number;
}): string => `ใช้ ${cost} แต้ม เมื่อเปิดแล้วจะเหลือ ${remaining} แต้ม`;
export const spendOnHint = (cost: number): string => `ใช้ ${cost} แต้มเปิดคำใบ้`;
export const HINT_NOT_OPENED = 'เปิดคำใบ้ไม่สำเร็จ ลองอีกครั้งได้ ระบบไม่หักแต้มซ้ำ';
export const HINT_UNAFFORDABLE = 'แต้มไม่พอ จึงยังไม่ได้หักแต้ม';
export const HINT_CHANGED = 'คำใบ้ของกิจกรรมนี้เปลี่ยนไป ยังไม่ได้หักแต้ม';
