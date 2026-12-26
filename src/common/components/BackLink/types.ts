import type { ReactNode } from 'react';
import type { To } from 'react-router';

export interface BackLinkProps {
  to: To;
  children: ReactNode;
}
