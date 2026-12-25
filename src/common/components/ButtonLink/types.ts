import type { ComponentPropsWithRef } from 'react';
import type { Link } from 'react-router';
import type { ButtonVariant } from 'common/components/Button/types';

/** Props of the link; the router's link props are passed on. */
export interface ButtonLinkProps extends ComponentPropsWithRef<typeof Link> {
  variant?: ButtonVariant;
}
