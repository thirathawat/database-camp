import type { ReactNode } from 'react';

/** What ties a control to its label, error and rule. */
export interface FieldControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export interface FieldFrameProps {
  label: string;
  /** What is wrong with the value, shown below the box. */
  errorMessage?: string;
  /** What a value must be like, in view below the box. */
  rule?: string;
  /** The ID of the control; one is made without it. */
  id?: string;
  'aria-describedby'?: string;
  className?: string;
  /** Renders the control with all of the props it is given. */
  children: (control: FieldControlProps) => ReactNode;
}
