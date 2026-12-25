/**
 * Tells whether an address from the content can be followed: only a secure web
 * address can.
 *
 * @example
 * ```ts
 * isHttpsUrl('https://example.com/video') // true
 * ```
 */
export default function isHttpsUrl(url: string): boolean {
  return URL.canParse(url) && new URL(url).protocol === 'https:';
}
