export const OUTCOME_UNKNOWN =
  'ยังไม่ทราบผล คำตอบอาจไปถึงหรือไม่ถึง ส่งอีกครั้งได้ ไม่นับเป็นสองครั้ง';
export const NOT_SENT = 'ส่งไม่สำเร็จ ยังไม่ได้นับผล';
export const TOO_MANY_ATTEMPTS =
  'ส่งข้อสอบหลายครั้งเกินไปภายในหนึ่งชั่วโมง ครั้งนี้ยังไม่ได้นับผล คำตอบยังอยู่ ส่งคำตอบชุดเดิมได้ในภายหลัง';
export const unfitAnswer = (number: number): string =>
  `ยังไม่ได้นับผล คำตอบข้อที่ ${number} ใช้ไม่ได้`;
export const fixAnswer = (number: number): string => `แก้คำตอบข้อที่ ${number}`;
export const SOME_UNFIT = 'ยังไม่ได้นับผล มีคำตอบที่ใช้ไม่ได้ ตรวจคำตอบแล้วส่งอีกครั้ง';
export const QUESTIONS_CHANGED = 'คำถามเปลี่ยนไปแล้ว ยังไม่ได้นับผล';
export const LOAD_QUESTIONS = 'โหลดคำถามใหม่';
export const LOADING_FAILED = 'โหลดคำถามใหม่ไม่สำเร็จ';
