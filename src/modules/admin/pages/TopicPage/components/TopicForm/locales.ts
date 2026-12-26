export const LIVE_NOTE = 'ถ้าผู้เรียนเห็นหัวข้อนี้อยู่แล้ว สิ่งที่บันทึกจะแสดงทันที';
export const DELETE_NOTE = 'ยังไม่มีบทเรียนหรือแบบทดสอบใช้หัวข้อนี้ ลบแล้วกู้คืนไม่ได้';
export const DELETE_RULE = 'ลบได้เมื่อไม่มีบทเรียนหรือแบบทดสอบใช้หัวข้อนี้ ลบแล้วกู้คืนไม่ได้';
export const EXAM_PUBLISHED =
  'ลบไม่ได้ เพราะแบบทดสอบท้ายหัวข้อนี้เผยแพร่แล้ว จึงย้ายไปหัวข้ออื่นหรือลบไม่ได้อีก';
const nameUse = (lessonCount: number, examCount: number): string => {
  const users = [
    lessonCount > 0 && `บทเรียน ${lessonCount} บท`,
    examCount > 0 && `แบบทดสอบ ${examCount} ชุด`,
  ]
    .filter(Boolean)
    .join('และ');
  return `ลบไม่ได้ เพราะมี${users}ใช้หัวข้อนี้อยู่ รวมแบบร่าง`;
};
export const inUse = (lessonCount: number, examCount: number): string =>
  `${nameUse(lessonCount, examCount)} ย้ายหรือลบก่อน แล้วโหลดหน้านี้ใหม่`;
/** Whether a draft exam was published before is not known. */
export const inUseWithDraftExam = (
  lessonCount: number,
  examCount: number,
): string =>
  `${nameUse(lessonCount, examCount)} ถ้าแบบทดสอบท้ายหัวข้อนี้เคยเผยแพร่ จะย้ายหรือลบแบบทดสอบและหัวข้อนี้ไม่ได้อีก ถ้าไม่เคย ย้ายหรือลบทั้งหมดก่อน แล้วโหลดหน้านี้ใหม่`;
