import type { FieldRefusal } from 'modules/account/hooks/useFieldErrors/types';
import * as accountLocales from 'modules/account/locales';

export const PASSWORD_REFUSAL: FieldRefusal<'password'> = {
  field: 'password',
  message: accountLocales.PASSWORD_REFUSED,
};
