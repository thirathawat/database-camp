import type { ComponentPropsWithRef } from 'react';
import type { FieldFrameProps } from 'common/components/FieldFrame/types';

/** Props of the text area; native `textarea` props are passed on. */
export interface TextAreaProps
  extends
    ComponentPropsWithRef<'textarea'>,
    Pick<FieldFrameProps, 'label' | 'errorMessage' | 'rule'> {}
