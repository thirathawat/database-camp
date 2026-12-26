export const BACK_TO_CONTENT = 'กลับไปจัดการเนื้อหา';
export const TOPICS_FAILED = 'โหลดรายการหัวข้อไม่สำเร็จ';
export const ADD_TOPIC = 'เพิ่มหัวข้อ';
export const EDIT_TOPIC = 'แก้ไขหัวข้อ';
export const editTopic = (title: string): string => `${EDIT_TOPIC} ${title}`;

/** The title of something, or words for one that has none yet. */
export const nameTitle = (name: string, title: string): string =>
  title.trim() || `${name}ที่ยังไม่มีชื่อ`;

export const TOPIC = 'หัวข้อ';
export const LESSON = 'บทเรียน';
export const CHOOSE_TOPIC = 'เลือกหัวข้อ';

export const ADD_LESSON = 'เพิ่มบทเรียน';
export const LESSON_TITLE = 'ชื่อบทเรียน';
export const LESSON_TITLE_RULE = 'ผู้เรียนเห็นชื่อนี้ในคอร์สเรียนและบนหัวบทเรียน';
export const nameLesson = (title: string): string => nameTitle(LESSON, title);

export const ACTIVITY = 'กิจกรรม';
export const nameActivity = (title: string): string =>
  nameTitle(ACTIVITY, title);
export const activityAt = (number: number): string => `${ACTIVITY}ที่ ${number}`;
export const hintAt = (number: number): string => `คำใบ้ที่ ${number}`;
export const optionAt = (number: number): string => `ตัวเลือกที่ ${number}`;
export const CORRECT_OPTION = 'คำตอบที่ถูก';
export const pairAt = (number: number): string => `คู่ที่ ${number}`;
export const blankAt = (number: number): string => `ช่องว่างที่ ${number}`;
export const groupAt = (number: number): string => `กลุ่มที่ ${number}`;
export const itemAt = (number: number): string => `รายการที่ ${number}`;
export const tableAt = (number: number): string => `ตารางที่ ${number}`;
export const columnAt = (number: number): string => `คอลัมน์ที่ ${number}`;
export const sampleAt = (number: number): string => `ตัวอย่างที่ ${number}`;
export const decoyTableAt = (number: number): string => `ตารางหลอกที่ ${number}`;
export const decoyColumnAt = (number: number): string => `คอลัมน์หลอกที่ ${number}`;
export const SHOWS_GAPS = 'แสดงช่องที่ต้องเติม';
/** The setting that shows a part to learners from the start. */
export const givenMark = (part: string): string => `แสดง${part}ให้ผู้เรียน`;
export const decoyAt = (number: number): string => `ตัวหลอกที่ ${number}`;

export const EXAM = 'แบบทดสอบ';
export const ADD_EXAM = 'เพิ่มแบบทดสอบ';
export const EXAM_KIND = 'ชนิดของแบบทดสอบ';
export const EXAM_TITLE = 'ชื่อแบบทดสอบ';
export const EXAM_TITLE_RULE = 'ผู้เรียนเห็นชื่อนี้ในหน้าแบบทดสอบ';
export const nameExam = (title: string): string => nameTitle(EXAM, title);

export const QUESTION = 'คำถาม';
export const questionAt = (number: number): string => `${QUESTION}ที่ ${number}`;

export const STORY = 'เรื่องราว';
export const STORY_RULE = 'สถานการณ์ที่ผู้เรียนอ่านก่อนตอบ ใช้ Markdown ได้';
export const PROMPT = 'คำถามหรือคำสั่ง';

export const TOPIC_TITLE = 'ชื่อหัวข้อ';
export const TOPIC_TITLE_RULE = 'ผู้เรียนเห็นชื่อนี้ในคอร์สเรียน';
export const TOPIC_TITLE_MISSING = 'กรอกชื่อหัวข้อ';
export const TOPIC_SUMMARY = 'คำอธิบายสั้น (ไม่บังคับ)';
export const TOPIC_SUMMARY_RULE = 'แสดงใต้ชื่อหัวข้อในคอร์สเรียน';
export const POSITION = 'ลำดับ';
export const TOPIC_POSITION_RULE = 'หัวข้อที่เลขน้อยกว่าอยู่ก่อน ถ้าเลขซ้ำกันจะเรียงตามชื่อ';
export const POSITION_MISTAKEN = 'กรอกลำดับเป็นจำนวนเต็ม เช่น 3';

export const deleted = (name: string, title: string): string =>
  `ลบ${name} “${title}” แล้ว`;

export const NOT_ADMIN = 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว';
export const TOO_LARGE = 'ข้อความยาวเกินกว่าที่ระบบรับได้';
export const REFUSED = 'ระบบไม่รับข้อมูลนี้ สิ่งที่กรอกยังอยู่ในหน้านี้';
export const OUTDATED = 'เนื้อหานี้เปลี่ยนไปหลังจากคุณเปิด โหลดหน้านี้ใหม่เพื่อดูฉบับล่าสุดก่อน';
export const GONE = 'เนื้อหานี้ถูกลบไปแล้ว สิ่งที่กรอกยังอยู่ในหน้านี้';
export const ACTIVITY_ID_TAKEN =
  'กิจกรรมหนึ่งในบทเรียนนี้มีรหัสซ้ำกับกิจกรรมในบทเรียนอื่น บันทึกได้หลังจากลบกิจกรรมนั้นแล้วเพิ่มใหม่';
export const TOPIC_IN_USE = 'ลบหัวข้อนี้ไม่ได้ เพราะยังมีบทเรียนหรือแบบทดสอบที่ใช้หัวข้อนี้';
export const OTHER_EXAM_PUBLISHED =
  'มีแบบทดสอบชนิดเดียวกันเผยแพร่อยู่แล้ว เลิกเผยแพร่ชุดนั้นก่อน แบบทดสอบท้ายหัวข้อเผยแพร่ได้หัวข้อละหนึ่งชุด';
export const EXAM_LIVE_NOTE =
  'ถ้าบันทึกหรือเลิกเผยแพร่ระหว่างที่มีผู้เรียนทำอยู่ คำตอบชุดนั้นจะไม่ถูกนับ ผลสอบและเหรียญตราที่ได้ไปแล้วยังอยู่';
export const EXAM_WAS_PUBLISHED =
  'ลบไม่ได้ เพราะแบบทดสอบนี้เคยเผยแพร่แล้ว ผู้เรียนอาจมีผลสอบหรือเหรียญตราจากแบบทดสอบนี้ เก็บไว้เป็นแบบร่างได้';
