import type { FieldRefusal } from 'modules/account/hooks/useFieldErrors/types';
import * as locales from 'modules/account/locales';
import { RefusalCode } from 'modules/api/constants';
import type { RegisterAccountParams } from 'modules/api/services/registerAccount/types';
import type { Problem } from 'modules/api/types';

export const REFUSED_FIELD_MAPPER: Partial<
  Record<Problem['code'], FieldRefusal<keyof RegisterAccountParams>>
> = {
  [RefusalCode.NameInvalid]: { field: 'name', message: locales.NAME_REFUSED },
  [RefusalCode.EmailInvalid]: {
    field: 'email',
    message: locales.EMAIL_REFUSED,
  },
  [RefusalCode.EmailTaken]: { field: 'email', message: locales.EMAIL_TAKEN },
  [RefusalCode.PasswordInvalid]: {
    field: 'password',
    message: locales.PASSWORD_REFUSED,
  },
};
