export const CREATE = 'สร้างหัวข้อ';
export const CREATING = 'กำลังสร้าง';
export const UNCONFIRMED =
  'ยืนยันไม่ได้ว่าสร้างหัวข้อนี้แล้วหรือยัง ลองอีกครั้งได้ ระบบจะตรวจก่อนสร้าง';
export const created = (title: string): string =>
  `เพิ่มหัวข้อ “${title}” แล้ว ผู้เรียนจะเห็นเมื่อมีบทเรียนหรือแบบทดสอบท้ายหัวข้อที่เผยแพร่แล้ว`;
