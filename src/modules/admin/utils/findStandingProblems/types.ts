import type { PartProblem } from 'modules/admin/types';

export interface FindStandingProblemsParams {
  problems: PartProblem[];
  /** The content that the problems are about. */
  sent: unknown;
  /** The content as it is now. */
  draft: unknown;
}
