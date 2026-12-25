import type { LucideIcon } from 'lucide-react';

export interface NavigationLinkProps {
  label: string;
  /** The place the link leads to. */
  address: string;
  Icon: LucideIcon;
  /** Patterns of the pages below the place. */
  childPaths: string[];
}
