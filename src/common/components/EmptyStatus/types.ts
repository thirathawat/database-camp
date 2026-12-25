import type { ReactNode } from 'react';

export interface EmptyStatusProps {
  /** Why there is nothing here, and where to go when there is somewhere. */
  children: ReactNode;
  /** Where the parent places it. */
  className?: string;
}
