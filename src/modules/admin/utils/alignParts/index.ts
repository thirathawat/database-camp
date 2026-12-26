import type { Alignment } from './types';

/**
 * Tells where each part of a list without IDs is after an edit, or -1 when it
 * was removed. Parts keep their order, new ones come last, and an edited part
 * is recognized by what is left of it.
 *
 * @example
 * ```ts
 * alignParts(['a', 'b', 'c'], ['b', 'c', '']) // [-1, 0, 1]
 * ```
 */
export default function alignParts(
  before: unknown[],
  after: unknown[],
): number[] {
  // The best alignment with none of the parts after, with the first, and so on.
  let row: Alignment[] = [undefined, ...after].map(() => ({
    likeness: 0,
    places: [],
  }));
  before.forEach((part, from) => {
    const next: Alignment[] = [];
    row.forEach(({ likeness, places }, count) => {
      const to = count - 1;
      const removed = { likeness, places: [...places, -1] };
      const withoutLast = next[to];
      const beforeLast = row[to];
      // Parts are added at the end, so none moves down.
      const kept = to <= from &&
        beforeLast && {
          // Staying in place only decides between parts that are equally alike.
          likeness:
            beforeLast.likeness +
            countSameValues(part, after[to]) * (before.length + 1) +
            (from === to ? 1 : 0),
          places: [...beforeLast.places, to],
        };
      next.push(
        [withoutLast, kept].reduce<Alignment>(
          (best, other) =>
            other && other.likeness > best.likeness ? other : best,
          removed,
        ),
      );
    });
    row = next;
  });
  return row.at(-1)?.places ?? [];
}

function countSameValues(a: unknown, b: unknown): number {
  if (!isHolder(a) || !isHolder(b)) {
    return Object.is(a, b) ? 1 : 0;
  }
  return Object.keys(a).reduce(
    (count, key) => count + countSameValues(a[key], b[key]),
    0,
  );
}

function isHolder(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
