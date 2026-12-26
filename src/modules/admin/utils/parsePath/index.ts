/**
 * Splits the path of a part of the content into its steps, where a number is
 * the place in a list.
 *
 * @example
 * ```ts
 * parsePath('activities[0].title') // ['activities', 0, 'title']
 * ```
 */
export default function parsePath(path: string): (string | number)[] {
  return (path.match(/[^.[\]]+/g) ?? []).map((step) =>
    /^\d+$/.test(step) ? Number(step) : step,
  );
}
