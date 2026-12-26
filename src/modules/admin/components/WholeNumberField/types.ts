import type { TextFieldProps } from 'common/components/TextField/types';

/** Props of the field; those of a text field are passed on. */
export interface WholeNumberFieldProps extends Omit<
  TextFieldProps,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'
> {
  /** `NaN` stands for a text that is not a whole number. */
  value: number;
  onChange: (value: number) => void;
}
