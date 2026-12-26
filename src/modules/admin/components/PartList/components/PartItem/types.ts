import type { ReactNode } from 'react';

export interface PartItemProps {
  id: string;
  name: string;
  children: ReactNode;
  index: number;
  onRemove: (index: number) => void;
}
