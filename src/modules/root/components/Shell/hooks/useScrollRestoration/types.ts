import type { Location } from 'react-router';

export interface UseScrollRestorationParams {
  /** The element that pages are rendered in, once it is there. */
  main: HTMLElement | null;
  /** The entry of the history that is shown. */
  location: Pick<Location, 'key' | 'pathname'>;
}
