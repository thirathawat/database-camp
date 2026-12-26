import type { PartProblem } from 'modules/admin/types';
import parsePath from 'modules/admin/utils/parsePath';
import { MAIN_LISTS, TEXT_FIELDS } from './constants';
import * as locales from './locales';
import { MESSAGE_MAPPER, PLACE_MAPPER, TEXT_MESSAGE_MAPPER } from './mappers';
import type { ProblemDescription } from './types';

/**
 * Says where a problem of a draft is and what to do about it.
 *
 * @example
 * ```ts
 * describeProblem({
 *   path: 'activities[0].title',
 *   code: ContentProblemCode.Missing,
 * }) // { place: 'กิจกรรมที่ 1', message: 'กรอกชื่อ' }
 * ```
 */
export default function describeProblem({
  path,
  code,
}: PartProblem): ProblemDescription {
  const steps = parsePath(path);
  const places = steps.flatMap((step, index) => {
    const toPlace = PLACE_MAPPER[String(steps[index - 1])];
    return typeof step === 'number' && toPlace ? [toPlace(step + 1)] : [];
  });
  const isInPart = MAIN_LISTS.includes(String(steps[0])) && steps.length > 1;
  const field = steps
    .slice(isInPart ? 1 : 0)
    .filter((step) => typeof step === 'string')
    .join('.');
  const isText = TEXT_FIELDS.includes(field.split('.').at(-1) ?? '');

  return {
    place: places.join(' '),
    message:
      MESSAGE_MAPPER[field]?.[code] ??
      (isText ? TEXT_MESSAGE_MAPPER[code] : undefined) ??
      locales.REFUSED,
  };
}
