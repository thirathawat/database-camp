import type { AnswerFormProps } from 'modules/course/pages/ActivityPage/components/AnswerForm/types';

export interface ReviewFormProps extends Omit<AnswerFormProps, 'submission'> {
  /** The activity whose diagrams are reviewed. */
  diagramActivityId: string;
  /** Loads the lesson again. */
  onReload: () => void;
  /** Whether the lesson is being loaded again. */
  isReloading: boolean;
}
