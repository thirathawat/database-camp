import type { RegisterAccountParams } from 'modules/api/services/registerAccount/types';

/** What is wrong with each field of a registration; a right one is left out. */
export type RegistrationMistakes = Partial<RegisterAccountParams>;
