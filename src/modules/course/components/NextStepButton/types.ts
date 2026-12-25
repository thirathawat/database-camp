import type { ButtonLinkProps } from 'common/components/ButtonLink/types';

/** Props of the orange button; it is always a link. */
export type NextStepButtonProps = Omit<ButtonLinkProps, 'variant'>;
