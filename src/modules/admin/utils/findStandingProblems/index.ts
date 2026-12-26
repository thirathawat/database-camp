import type { PartProblem } from 'modules/admin/types';
import isSameContent from 'modules/admin/utils/isSameContent';
import parsePath from 'modules/admin/utils/parsePath';
import type { FindStandingProblemsParams } from './types';

/**
 * Keeps the problems of the parts that nobody has changed since.
 *
 * @example
 * ```ts
 * findStandingProblems({ problems, sent, draft: { ...sent, title: 'Keys' } })
 * ```
 */
export default function findStandingProblems({
  problems,
  sent,
  draft,
}: FindStandingProblemsParams): PartProblem[] {
  return problems.filter(({ path }) => {
    const steps = parsePath(path);
    return isSameContent(readPart(sent, steps), readPart(draft, steps));
  });
}

function readPart(content: unknown, steps: (string | number)[]): unknown {
  return steps.reduce(
    (part, step) =>
      (part as Record<string | number, unknown> | null | undefined)?.[step],
    content,
  );
}
