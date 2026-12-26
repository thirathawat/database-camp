import type { ReactNode } from 'react';

export interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** What the setting does. */
  rule?: string;
  children: ReactNode;
}
