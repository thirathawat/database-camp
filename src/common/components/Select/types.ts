import type { ComponentPropsWithRef } from 'react';

/**
 * Props of the list. Native `select` props and `option` children pass on;
 * `className` places the list together with its arrow.
 */
export type SelectProps = ComponentPropsWithRef<'select'>;
