export const GO_TO_EXAMS = 'ไปที่แบบทดสอบ';
export const questionLabel = (number: number): string => `ข้อที่ ${number}`;
export const score = ({
  correctCount,
  questionCount,
}: {
  correctCount: number;
  questionCount: number;
}): string => `ตอบถูก ${correctCount} จาก ${questionCount} ข้อ`;
