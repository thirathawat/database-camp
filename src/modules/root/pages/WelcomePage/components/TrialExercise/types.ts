import type { ResultKind } from 'common/components/ResultPanel/constants';

/** What pressing the button under the exercise came to. */
export interface TrialFeedback {
  kind: ResultKind;
  message: string;
}
