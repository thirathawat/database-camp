import { ExerciseKind } from 'modules/api/constants';

/** What learners do in each kind of exercise. */
export const TASK_MAPPER: Record<ExerciseKind, string> = {
  [ExerciseKind.MultipleChoice]: 'เลือกข้อที่ถูกหนึ่งข้อหรือหลายข้อ',
  [ExerciseKind.Matching]: 'หาคำที่คู่กันของแต่ละข้อความ',
  [ExerciseKind.Completion]: 'เลือกคำใส่ช่องว่างในประโยค',
  [ExerciseKind.Grouping]: 'แยกรายการเข้ากลุ่มที่ถูก',
  [ExerciseKind.FunctionalDependencies]: 'เติมตัวกำหนดและคอลัมน์ที่ถูกกำหนด',
  [ExerciseKind.Diagram]: 'สร้างตารางและความสัมพันธ์',
  [ExerciseKind.PeerReview]: 'หาข้อผิดพลาดในแผนภาพของคนอื่น',
};
