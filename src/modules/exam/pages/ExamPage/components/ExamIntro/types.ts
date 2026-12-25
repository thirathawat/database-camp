import type { Exam } from 'modules/api/types';

export interface ExamIntroProps {
  exam: Exam;
  onStart: () => void;
}
