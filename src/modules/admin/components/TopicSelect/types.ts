import type { SelectFieldProps } from 'common/components/SelectField/types';
import type { TopicDocument } from 'modules/admin/types';

/** Props of the list; those of a select field are passed on. */
export interface TopicSelectProps extends Omit<
  SelectFieldProps,
  'label' | 'value' | 'defaultValue' | 'onChange' | 'children'
> {
  topics: TopicDocument[];
  /** The ID of a topic, also of one that is gone; empty for none. */
  value: string;
  onChange: (topicId: string) => void;
}
