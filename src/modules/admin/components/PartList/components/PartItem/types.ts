import type { ReactNode } from 'react';

export interface PartItemProps {
  id: string;
  name: string;
  /** One field, with the button beside it instead of below. */
  isCompact: boolean;
  errorMessage?: string;
  children: ReactNode;
  index: number;
  onRemove: (index: number) => void;
}
