import type { PartLink } from 'modules/admin/components/PartLinks/types';

export interface PartLinkItemProps<Part extends PartLink> {
  part: Part;
  index: number;
  isLast: boolean;
  /** What the part is called by its number. */
  name: string;
  onMove: (part: Part, from: number, to: number) => void;
}
