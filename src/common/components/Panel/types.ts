import type { ComponentPropsWithRef } from 'react';

/**
 * `work` is white, `nextStep` the large pale blue panel, `story` warm sand and
 * `part` a light blue block inside another panel.
 */
export type PanelVariant = 'work' | 'nextStep' | 'story' | 'part';

/** Props of the panel; native `section` props are passed on. */
export interface PanelProps extends ComponentPropsWithRef<'section'> {
  variant?: PanelVariant;
}
