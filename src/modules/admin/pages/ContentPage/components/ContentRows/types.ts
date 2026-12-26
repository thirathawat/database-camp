import type { ReactNode } from 'react';

export interface ContentRowsProps {
  /** Tells screen readers what kind of content the list holds. */
  label: string;
  children: ReactNode;
}
