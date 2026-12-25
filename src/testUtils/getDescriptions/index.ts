/**
 * What a screen reader reads with an element after its name: the texts that
 * `aria-describedby` points at, in that order.
 *
 * @example
 * ```ts
 * getDescriptions(screen.getByLabelText('ชื่อ')) // ['กรอกชื่อ']
 * ```
 */
export default function getDescriptions(element: Element): string[] {
  const ids = element.getAttribute('aria-describedby')?.split(' ') ?? [];
  return ids.map(
    (id) => element.ownerDocument.getElementById(id)?.textContent ?? '',
  );
}
