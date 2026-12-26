import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import * as locales from './locales';

/**
 * What to say where nothing was counted and the same answers can be sent again.
 * After any other failure the outcome is unknown.
 */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AttemptIdTaken]: locales.NOT_SENT,
    [RefusalCode.TooManyAttempts]: locales.TOO_MANY_ATTEMPTS,
  };
