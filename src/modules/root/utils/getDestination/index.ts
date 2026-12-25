import { SiteQueryKey } from 'modules/root/keys';

// NOTE: `URL.canParse` is newer than the browsers that the build supports.
const readAddress = (path: string) => {
  try {
    return new URL(path, window.location.origin);
  } catch {
    return undefined;
  }
};

/**
 * Reads which page to open after registering or signing in. Anyone can write an
 * address, so only a path within the site counts.
 *
 * @param search - The query of the current address
 *
 * @example
 * ```ts
 * getDestination('?destination=%2Fexams') // '/exams'
 * ```
 */
export default function getDestination(search: string): string | undefined {
  const path = new URLSearchParams(search).get(SiteQueryKey.Destination);
  if (!path?.startsWith('/')) {
    return undefined;
  }
  const url = readAddress(path);
  // NOTE: A path of two slashes would be read as another host once navigated to.
  if (url?.origin !== window.location.origin || url.pathname.startsWith('//')) {
    return undefined;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
