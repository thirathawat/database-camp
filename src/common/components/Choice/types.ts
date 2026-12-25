import type { ComponentPropsWithRef, ReactNode } from 'react';

/** Props of the card; native `input` props are passed on. */
export interface ChoiceProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> {
  type: 'radio' | 'checkbox';
  children: ReactNode;
}
