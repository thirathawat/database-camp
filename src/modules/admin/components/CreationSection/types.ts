import type { ContentCollection } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

export interface CreationSectionProps {
  collection: ContentCollection;
  /** The text of the button. */
  label: string;
  isSending: boolean;
  problem?: Problem;
}
