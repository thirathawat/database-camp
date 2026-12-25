import { MAX_NAME_CHARACTERS } from 'modules/account/constants';
import * as locales from 'modules/account/locales';

/**
 * Finds what the server would refuse in a name.
 *
 * @returns What to tell the person, or nothing for a name that can be sent
 *
 * @example
 * ```ts
 * findNameMistake('Mint') // undefined
 * ```
 */
export default function findNameMistake(name: string): string | undefined {
  // The server drops the spaces around a name and counts code points.
  const characters = [...name.trim()].length;
  if (characters === 0) {
    return locales.NAME_MISSING;
  }
  return characters > MAX_NAME_CHARACTERS ? locales.NAME_TOO_LONG : undefined;
}
