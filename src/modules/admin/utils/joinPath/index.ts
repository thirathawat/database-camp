/**
 * Writes the steps to a part of the content as a path, as the server does.
 *
 * @example
 * ```ts
 * joinPath(['activities', 0, 'title']) // 'activities[0].title'
 * ```
 */
export default function joinPath(steps: (string | number)[]): string {
  return steps
    .map((step) => (typeof step === 'number' ? `[${step}]` : `.${step}`))
    .join('')
    .replace(/^\./, '');
}
