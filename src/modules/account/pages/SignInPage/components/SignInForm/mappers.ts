import * as locales from 'modules/account/locales';
import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** The refusals that signing in explains itself, without a way to try again. */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.CredentialsWrong]: locales.CREDENTIALS_WRONG,
    [RefusalCode.TooManySignIns]: locales.TOO_MANY_SIGN_INS,
  };
