/**
 * Compares two texts by code, as the server does, for putting them in order.
 *
 * @example
 * ```ts
 * ['b', 'a'].toSorted(compareTexts) // ['a', 'b']
 * ```
 */
export default function compareTexts(a: string, b: string): number {
  return a < b ? -1 : Number(a > b);
}
