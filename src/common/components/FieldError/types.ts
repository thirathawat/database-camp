import type { ReactNode } from 'react';

export interface FieldErrorProps {
  /** For the `aria-describedby` of the control. */
  id: string;
  children: ReactNode;
}
