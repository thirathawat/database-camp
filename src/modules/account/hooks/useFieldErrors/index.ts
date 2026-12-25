import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { UseFieldErrorsParams, UseFieldErrorsReturn } from './types';

const focusField = (
  formRef: RefObject<HTMLFormElement | null>,
  field: string,
) => {
  formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
};

/**
 * Holds what is wrong with the fields of a form, and moves the focus to the
 * first field that needs another look.
 *
 * A refusal is about the value that was sent, so it is dropped once that field
 * changes.
 *
 * @example
 * ```ts
 * const { errorOf, showMistakes, handleFieldChange } = useFieldErrors({
 *   formRef,
 *   refusal,
 * })
 * if (showMistakes(findRegistrationMistakes(registration))) {
 *   return
 * }
 * ```
 */
export default function useFieldErrors<Field extends string>({
  formRef,
  refusal,
}: UseFieldErrorsParams<Field>): UseFieldErrorsReturn<Field> {
  const [mistakes, setMistakes] = useState<Partial<Record<Field, string>>>({});
  const [isOutdated, setOutdated] = useState(false);
  // NOTE: Without a refusal, as while sending, the next one starts afresh.
  if (isOutdated && !refusal) {
    setOutdated(false);
  }
  const standingRefusal = isOutdated ? undefined : refusal;

  useEffect(() => {
    if (standingRefusal?.field) {
      focusField(formRef, standingRefusal.field);
    }
  }, [formRef, standingRefusal?.field]);

  const errorOf = (field: Field) =>
    mistakes[field] ??
    (standingRefusal?.field === field ? standingRefusal.message : undefined);

  const showMistakes = (found: Partial<Record<Field, string>>) => {
    // NOTE: A screen reader reads the error with the field only if it is there.
    flushSync(() => setMistakes(found));
    const mistaken = Object.keys(found).find((field) => found[field as Field]);
    if (mistaken) {
      focusField(formRef, mistaken);
    }
    return Boolean(mistaken);
  };

  const handleFieldChange = ({ target }: FormEvent<HTMLFormElement>) => {
    if ((target as HTMLInputElement).name === refusal?.field) {
      setOutdated(true);
    }
  };

  return { errorOf, showMistakes, standingRefusal, handleFieldChange };
}
