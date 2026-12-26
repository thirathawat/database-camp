import type { FieldFrameProps } from 'common/components/FieldFrame/types';
import type { SelectProps } from 'common/components/Select/types';

/** Props of the field; those of the list are passed on. */
export interface SelectFieldProps
  extends
    SelectProps,
    Pick<FieldFrameProps, 'label' | 'errorMessage' | 'rule'> {}
