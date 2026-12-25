import type { HoldsGivenParams } from './types';

/**
 * Reports whether an old answer still has every filled part that the exercise
 * gives, at the same place. With gaps shown, its lists also have to be as long.
 */
export default function holdsGiven({
  given,
  answer,
  showsGaps,
}: HoldsGivenParams): boolean {
  if (typeof given !== 'object') {
    return !given || given === answer;
  }
  const old = answer as Partial<Record<string, unknown>> | undefined;
  const isOtherLength =
    showsGaps && Array.isArray(given) && old?.length !== given.length;
  return (
    !isOtherLength &&
    Object.entries(given as object).every(([key, value]) =>
      holdsGiven({ given: value, answer: old?.[key], showsGaps }),
    )
  );
}
