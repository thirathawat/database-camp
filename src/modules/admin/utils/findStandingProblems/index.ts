import type { PartProblem } from 'modules/admin/types';
import isSameContent from 'modules/admin/utils/isSameContent';
import joinPath from 'modules/admin/utils/joinPath';
import parsePath from 'modules/admin/utils/parsePath';
import type { FindStandingProblemsParams } from './types';

/**
 * Keeps the problems of the parts that nobody has changed since, each with the
 * path to where its part is now. A part with an ID may have moved.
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
  return problems.flatMap(({ path, code }) => {
    let sentPart = sent;
    let draftPart = draft;
    const steps = parsePath(path).map((step) => {
      sentPart = readPart(sentPart, step);
      const next = findStep(draftPart, step, sentPart);
      draftPart = readPart(draftPart, next);
      return next;
    });
    return isSameContent(sentPart, draftPart)
      ? [{ path: joinPath(steps), code }]
      : [];
  });
}

function readPart(whole: unknown, step: string | number): unknown {
  return (whole as Record<string | number, unknown> | null | undefined)?.[step];
}

function findStep(
  draftList: unknown,
  step: string | number,
  sentPart: unknown,
) {
  const id = readPart(sentPart, 'id');
  return Array.isArray(draftList) && id !== undefined
    ? draftList.findIndex((item) => readPart(item, 'id') === id)
    : step;
}
