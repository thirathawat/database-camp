import type { Attempt } from 'modules/api/types';

export interface WrongQuestionProps {
  /** As it was when the exam was taken. */
  question: Attempt['questions'][number];
  /** Its place in the exam, from 1. */
  number: number;
}
