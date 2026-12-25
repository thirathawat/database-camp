import { ExamStage } from 'modules/exam/constants';
import type { ExamDraft } from 'modules/exam/types';

export const NOT_STARTED: Omit<ExamDraft, 'revision'> = {
  place: { stage: ExamStage.Intro },
  answers: {},
};
