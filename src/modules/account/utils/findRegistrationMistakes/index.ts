import * as locales from 'modules/account/locales';
import findNameMistake from 'modules/account/utils/findNameMistake';
import findPasswordMistake from 'modules/account/utils/findPasswordMistake';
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
