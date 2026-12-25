import type { Hint, Problem } from 'modules/api/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

export interface UseHintOpeningParams {
  activityId: string;
  requests: ExclusiveRequest;
  /** The server did not open the hint, or did not reply. */
  onRefusal: (code: Problem['code']) => void;
}

/** Why a hint was not opened. */
export interface HintFailure {
  hintId: string;
  /** The cost the learner had agreed to. */
  cost: number;
  code: Problem['code'];
}

export interface UseHintOpeningReturn {
  /** The texts of the hints opened here, by the hint's ID. */
  openedTexts: Record<string, string>;
  failure?: HintFailure;
  /** Takes the hint with the cost the learner was shown. */
  open: (hint: Pick<Hint, 'id' | 'cost'>) => Promise<void>;
}
