/**
 * Compares two pieces of content by what they hold. The order of fields does
 * not matter, because the server has its own.
 *
 * @example
 * ```ts
 * isSameContent({ title: 'Keys', cost: 5 }, { cost: 5, title: 'Keys' }) // true
 * ```
 */
export default function isSameContent(a: unknown, b: unknown): boolean {
  if (!isHolder(a) || !isHolder(b)) {
    return Object.is(a, b);
  }
  const keys = Object.keys(a);
  return (
    Array.isArray(a) === Array.isArray(b) &&
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && isSameContent(a[key], b[key]))
  );
}

function isHolder(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
