import type { Problem } from 'modules/api/types';

export interface ExplainProblemParams {
  problem: Problem;
  /** What to say when nobody knows whether the change was made. */
  unconfirmed: string;
}
