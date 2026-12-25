import type { ComponentPropsWithRef, ReactNode } from 'react';

/** Props of the checkbox; native `input` props are passed on. */
export interface CheckboxButtonProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> {
  /** Short text on the button. Give `aria-label` when it does not say enough. */
  children: ReactNode;
}
