import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_CHARACTERS,
} from 'modules/account/constants';
import * as locales from 'modules/account/locales';

/**
 * Finds what the server would refuse in a new password.
 *
 * @returns What to tell the person, or nothing for a password that can be sent
 *
 * @example
 * ```ts
 * findPasswordMistake('correct horse') // undefined
 * ```
 */
export default function findPasswordMistake(
  password: string,
): string | undefined {
  if ([...password].length < MIN_PASSWORD_CHARACTERS) {
    return locales.PASSWORD_TOO_SHORT;
  }
  return new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES
    ? locales.PASSWORD_TOO_LONG
    : undefined;
}
