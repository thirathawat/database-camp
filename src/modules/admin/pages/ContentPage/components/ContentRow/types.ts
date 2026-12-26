import type { LucideIcon } from 'lucide-react';

export interface ContentRowProps {
  to: string;
  /** Tells an exam from the lessons around it. */
  Icon?: LucideIcon;
  name: string;
  isPublished: boolean;
}
