import { ArrowRight } from 'lucide-react';
import ButtonLink from 'common/components/ButtonLink';
import type { NextStepButtonProps } from './types';

/** The orange button, of which a screen has at most one. */
export default function NextStepButton({
  children,
  ...props
}: NextStepButtonProps) {
  return (
    <ButtonLink variant="nextStep" {...props}>
      {children}
      <ArrowRight aria-hidden="true" />
    </ButtonLink>
  );
}
