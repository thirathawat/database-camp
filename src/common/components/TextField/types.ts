import type { ComponentPropsWithRef } from 'react';

/** Props of the text field; native `input` props are passed on. */
export interface TextFieldProps extends ComponentPropsWithRef<'input'> {
  label: string;
  /** What is wrong with the value, shown below the box. */
  errorMessage?: string;
}
