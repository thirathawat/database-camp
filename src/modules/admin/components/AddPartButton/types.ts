import type { ReactNode } from 'react';

export interface AddPartButtonProps {
  /** The path of the list; a link to a problem of the list leads here. */
  path: string;
  /** What is wrong with the list as a whole. */
  errorMessage?: string;
  children: ReactNode;
  onClick: () => void;
}
