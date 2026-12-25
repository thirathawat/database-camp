import { ExamKind } from 'modules/api/constants';

export const KIND_LABEL_MAPPER: Record<ExamKind, string> = {
  [ExamKind.Placement]: 'แบบทดสอบก่อนเรียน',
  [ExamKind.Topic]: 'แบบทดสอบท้ายหัวข้อ',
  [ExamKind.Final]: 'แบบทดสอบท้ายคอร์ส',
};
