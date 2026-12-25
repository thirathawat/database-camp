/** The sentence with a mark where the blank is. */
export const BLANK_IN_SENTENCE = ({
  blank,
  before,
  after,
}: {
  blank: string;
  before: string;
  after: string;
}): string => `${blank}: ${[before, '___', after].filter(Boolean).join(' ')}`;
