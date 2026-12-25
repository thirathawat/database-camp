import type { FormEvent, RefObject } from 'react';

/** Why the server refused one field. */
export interface FieldRefusal<Field extends string> {
  /** The `name` of the control. */
  field: Field;
  message: string;
}

export interface UseFieldErrorsParams<Field extends string> {
  formRef: RefObject<HTMLFormElement | null>;
  refusal?: FieldRefusal<Field>;
}

export interface UseFieldErrorsReturn<Field extends string> {
  /** What to show beside a field. */
  errorOf: (field: Field) => string | undefined;
  /** Shows what was found before sending, and says whether anything was. */
  showMistakes: (found: Partial<Record<Field, string>>) => boolean;
  /** The refusal while its field is as it was sent. */
  standingRefusal: FieldRefusal<Field> | undefined;
  /** For `onChange` of the form. */
  handleFieldChange: (event: FormEvent<HTMLFormElement>) => void;
}
