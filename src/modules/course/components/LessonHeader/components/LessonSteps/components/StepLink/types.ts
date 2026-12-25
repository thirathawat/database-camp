import type { ReactNode } from 'react';

export interface StepLinkProps {
  to: string;
  /** This step is on screen. */
  isCurrent: boolean;
  /** The number, check mark or icon before the name. */
  marker: ReactNode;
  children: ReactNode;
}
