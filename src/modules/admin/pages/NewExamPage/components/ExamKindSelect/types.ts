import type { SelectFieldProps } from 'common/components/SelectField/types';

/** Props of the list; those of a select field are passed on. */
export interface ExamKindSelectProps extends Omit<
  SelectFieldProps,
  'label' | 'rule' | 'value' | 'defaultValue' | 'onChange' | 'children'
> {
  /** The kind of exam; empty for none. */
  value: string;
  onChange: (kind: string) => void;
}
