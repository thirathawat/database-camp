import type { Feedback } from 'modules/course/pages/ActivityPage/types';

export interface AnswerFeedbackProps {
  lessonId: string;
  feedback?: Feedback;
  /** The activity to answer first; only a peer review has one. */
  diagramActivityId?: string;
}
