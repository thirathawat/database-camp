import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_CHARACTERS,
} from 'modules/account/constants';
import * as locales from 'modules/account/locales';
import findNameMistake from 'modules/account/utils/findNameMistake';
import type { RegisterAccountParams } from 'modules/api/services/registerAccount/types';
import type { RegistrationMistakes } from './types';

/**
 * Finds the obvious mistakes before a registration is sent. The server still
 * decides.
 *
 * @returns Nothing for each field that can be sent
 *
 * @example
 * ```ts
 * findRegistrationMistakes({ name, email, password })
 * ```
 */
export default function findRegistrationMistakes({
  name,
  email,
  password,
}: RegisterAccountParams): RegistrationMistakes {
  const nameMistake = findNameMistake(name);
  const emailMistake = /^[^\s@]+@[^\s@]+$/.test(email.trim())
    ? undefined
    : locales.EMAIL_MISTAKEN;
  const passwordMistake = findPasswordMistake(password);

  return {
    ...(nameMistake && { name: nameMistake }),
    ...(emailMistake && { email: emailMistake }),
    ...(passwordMistake && { password: passwordMistake }),
  };
}

function findPasswordMistake(password: string): string | undefined {
  if ([...password].length < MIN_PASSWORD_CHARACTERS) {
    return locales.PASSWORD_TOO_SHORT;
  }
  return new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES
    ? locales.PASSWORD_TOO_LONG
    : undefined;
}
