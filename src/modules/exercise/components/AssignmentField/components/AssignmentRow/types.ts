import type { TextOption } from 'modules/exercise/components/TextSelect/types';

/** The text chosen for the item at a place, counted from 0. */
export interface ItemValue {
  index: number;
  value: string;
}

export interface AssignmentRowProps {
  /** Of the list. */
  id: string;
  /** Counted from 0. */
  index: number;
  item: string;
  value: string;
  options: TextOption[];
  onValueChange: (chosen: ItemValue) => void;
}
