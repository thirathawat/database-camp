import type { ComponentPropsWithRef } from 'react';
import type { FieldFrameProps } from 'common/components/FieldFrame/types';

/** Props of the text field; native `input` props are passed on. */
export interface TextFieldProps
  extends
    ComponentPropsWithRef<'input'>,
    Pick<FieldFrameProps, 'label' | 'errorMessage' | 'rule'> {}
