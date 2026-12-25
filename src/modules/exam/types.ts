import type { Answer } from 'modules/api/types';
import type { ExamStage } from './constants';

/** Where the learner is in an exam. */
export type ExamPlace =
  | { stage: ExamStage.Intro }
  | { stage: ExamStage.Question; questionId: string }
  | { stage: ExamStage.Review };

/** An exam that is being answered, as it is kept in the tab. */
export interface ExamDraft {
  /** Of the exam that the answers belong to. */
  revision: number;
  place: ExamPlace;
  /** By question ID; a question that was not touched has none. */
  answers: Record<string, Answer>;
  /** Made before the first sending, so that sending again is the same attempt. */
  attemptId?: string;
}

/** Whose draft of which exam. */
export interface DraftOwner {
  learnerId: string;
  examId: string;
}
