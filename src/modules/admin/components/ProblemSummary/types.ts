import type { PartProblem } from 'modules/admin/types';

export interface ProblemSummaryProps {
  problems: PartProblem[];
  /** How often the document was refused; each time takes the focus. */
  refusalCount: number;
}
