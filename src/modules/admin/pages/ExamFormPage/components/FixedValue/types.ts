import type { ReactNode } from 'react';

export interface FixedValueProps {
  label: string;
  children: ReactNode;
  /** Why it cannot change, when that is not clear from elsewhere. */
  reason?: string;
}
