export const BACK_TO_CONTENT = 'กลับไปจัดการเนื้อหา';
export const TOPICS_FAILED = 'โหลดรายการหัวข้อไม่สำเร็จ';
export const ADD_TOPIC = 'เพิ่มหัวข้อ';
export const EDIT_TOPIC = 'แก้ไขหัวข้อ';
export const editTopic = (title: string): string => `${EDIT_TOPIC} ${title}`;

export const TOPIC = 'หัวข้อ';
export const LESSON = 'บทเรียน';
export const CHOOSE_TOPIC = 'เลือกหัวข้อ';

export const ADD_LESSON = 'เพิ่มบทเรียน';
export const LESSON_TITLE = 'ชื่อบทเรียน';
export const LESSON_TITLE_RULE = 'ผู้เรียนเห็นชื่อนี้ในคอร์สเรียนและบนหัวบทเรียน';
const LESSON_UNTITLED = 'บทเรียนที่ยังไม่มีชื่อ';
export const nameLesson = (title: string): string =>
  title.trim() || LESSON_UNTITLED;

export const TOPIC_TITLE = 'ชื่อหัวข้อ';
export const TOPIC_TITLE_RULE = 'ผู้เรียนเห็นชื่อนี้ในคอร์สเรียน';
export const TOPIC_TITLE_MISSING = 'กรอกชื่อหัวข้อ';
export const TOPIC_SUMMARY = 'คำอธิบายสั้น (ไม่บังคับ)';
export const TOPIC_SUMMARY_RULE = 'แสดงใต้ชื่อหัวข้อในคอร์สเรียน';
export const POSITION = 'ลำดับ';
export const TOPIC_POSITION_RULE = 'หัวข้อที่เลขน้อยกว่าอยู่ก่อน ถ้าเลขซ้ำกันจะเรียงตามชื่อ';
export const POSITION_MISTAKEN = 'กรอกลำดับเป็นจำนวนเต็ม เช่น 3';

export const NOT_ADMIN = 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว';
export const TOO_LARGE = 'ข้อความยาวเกินกว่าที่ระบบรับได้';
export const REFUSED = 'ระบบไม่รับข้อมูลนี้ สิ่งที่กรอกยังอยู่ในหน้านี้';
export const GONE = 'เนื้อหานี้ถูกลบไปแล้ว สิ่งที่กรอกยังอยู่ในหน้านี้';
export const TOPIC_IN_USE = 'ลบหัวข้อนี้ไม่ได้ เพราะยังมีบทเรียนหรือแบบทดสอบที่ใช้หัวข้อนี้';
