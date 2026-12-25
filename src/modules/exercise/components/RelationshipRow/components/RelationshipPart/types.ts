import type { TextOption } from 'modules/exercise/components/TextSelect/types';
import type { Relationship } from 'modules/api/types';

export interface PartValue {
  field: keyof Relationship;
  value: string;
}

export interface RelationshipPartProps {
  /** Of the list. */
  id: string;
  label: string;
  field: keyof Relationship;
  value: string;
  options: TextOption[];
  /** Whether the exercise wrote it, so that it cannot be changed. */
  isGiven: boolean;
  onPartChange: (chosen: PartValue) => void;
}
