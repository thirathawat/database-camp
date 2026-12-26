import * as adminLocales from 'modules/admin/locales';
import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** Why the latest version could not be opened; the others say `DISCARD_FAILED`. */
export const DISCARD_PROBLEM_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AdminOnly]: adminLocales.NOT_ADMIN,
    [RefusalCode.NotFound]: adminLocales.GONE,
  };
