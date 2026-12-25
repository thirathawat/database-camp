import type { FitPartsParams } from './types';

/**
 * Fits the parts of one list, each in its place. A part that the learner added
 * goes when none of its texts is left.
 */
export default function fitParts<Part>({
  parts,
  placeCount,
  fit,
  getTexts,
}: FitPartsParams<Part>): Part[] {
  return parts.flatMap((part, index) => {
    const fitted = fit(part, index);
    const isGone =
      index >= placeCount &&
      getTexts(part).some(Boolean) &&
      !getTexts(fitted).some(Boolean);
    return isGone ? [] : [fitted];
  });
}
