import type { PartProblem } from 'modules/admin/types';
import alignParts from 'modules/admin/utils/alignParts';
import isSameContent from 'modules/admin/utils/isSameContent';
import joinPath from 'modules/admin/utils/joinPath';
import parsePath from 'modules/admin/utils/parsePath';
import { RELATED_FIELD_MAPPER } from './mappers';
import type { FindStandingProblemsParams } from './types';

/**
 * Keeps the problems of the parts that nobody has changed since, each with the
 * path to where its part is now.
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
    let isRelatedSame = true;
    const steps = parsePath(path).map((step) => {
      const related = RELATED_FIELD_MAPPER[step];
      if (related) {
        isRelatedSame = isSameContent(
          readPart(sentPart, related),
          readPart(draftPart, related),
        );
      }
      const next = findStep(sentPart, draftPart, step);
      sentPart = readPart(sentPart, step);
      draftPart = readPart(draftPart, next);
      return next;
    });
    return isRelatedSame && isSameContent(sentPart, draftPart)
      ? [{ path: joinPath(steps), code }]
      : [];
  });
}

function readPart(whole: unknown, step: string | number): unknown {
  return (whole as Record<string | number, unknown> | null | undefined)?.[step];
}

function findStep(
  sentList: unknown,
  draftList: unknown,
  step: string | number,
) {
  if (
    typeof step === 'string' ||
    !Array.isArray(sentList) ||
    !Array.isArray(draftList)
  ) {
    return step;
  }
  const id = readPart(sentList[step], 'id');
  return id === undefined
    ? (alignParts(sentList, draftList)[step] ?? step)
    : draftList.findIndex((item) => readPart(item, 'id') === id);
}
