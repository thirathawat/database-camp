import * as locales from 'modules/admin/locales';
import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** Refusals of any change; the others say `REFUSED`. */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AdminOnly]: locales.NOT_ADMIN,
    [RefusalCode.TooLarge]: locales.TOO_LARGE,
  };
