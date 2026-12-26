import type { ContentCollection } from 'modules/api/constants';

export interface DeletePartPanelProps {
  /** What such a part is called. */
  kind: string;
  /** Tells the part from the others in the question. */
  name: string;
  /** Where the document is that the part belongs to. */
  collection: ContentCollection;
  onDelete: () => void;
}
