import type { ComponentPropsWithRef } from 'react';

/** `nextStep` is orange and leads to the next step; a screen has at most one. */
export type ButtonVariant = 'main' | 'nextStep' | 'soft';

/** Props of the button; native `button` props are passed on. */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  /** Given while the button is working, to name what it is doing. */
  workingLabel?: string;
}
