import type { TextAreaProps } from 'common/components/TextArea/types';

/** Props of the field; those of a text area are passed on. */
export interface MarkdownFieldProps extends Omit<
  TextAreaProps,
  'value' | 'defaultValue' | 'onChange'
> {
  value: string;
  onChange: (value: string) => void;
}
