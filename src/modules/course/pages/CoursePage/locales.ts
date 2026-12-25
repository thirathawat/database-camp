export const COURSE = 'คอร์สเรียน';
export const LOADING_FAILED = 'โหลดคอร์สเรียนไม่สำเร็จ';
export const NO_LESSONS = 'ยังไม่มีบทเรียน';
export const ALL_TOPICS = 'หัวข้อทั้งหมด';

export const PLACEMENT_EYEBROW = 'เริ่มตรงไหนดี';
export const START_EYEBROW = 'บทเรียนถัดไป';
export const CONTINUE_EYEBROW = 'เรียนต่อจากที่ค้างไว้';
export const EXAM_EYEBROW = 'ถึงเวลาทำแบบทดสอบ';
export const PROFILE_EYEBROW = 'ยอดเยี่ยม';
export const ALL_DONE = 'ทำครบทุกอย่างแล้ว';
export const PLACEMENT_NOTE = 'แบบทดสอบนี้ช่วยแนะนำหัวข้อที่ควรเรียน ทำได้ครั้งเดียว';
export const startFirstLesson = (title: string): string =>
  `หรือเริ่มบทเรียนแรก: ${title}`;
export const topicName = (title: string): string => `หัวข้อ: ${title}`;
export const doneActivities = ({
  doneCount,
  totalCount,
}: {
  doneCount: number;
  totalCount: number;
}): string => `ทำแล้ว ${doneCount} จาก ${totalCount} กิจกรรม`;

export const finishedLessons = ({
  finishedCount,
  totalCount,
}: {
  finishedCount: number;
  totalCount: number;
}): string => `เรียนแล้ว ${finishedCount} จาก ${totalCount} บทเรียน`;
export const FINISHED_LESSON = 'เรียนแล้ว';
export const NEXT_LESSON = 'บทถัดไป';
export const RECOMMENDED = 'แนะนำ';
export const TOPIC_EXAM = 'แบบทดสอบท้ายหัวข้อ';
