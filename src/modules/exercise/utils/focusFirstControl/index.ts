import focusInView from 'common/utils/focusInView';
import { CONTROL_SELECTOR } from './constants';

/**
 * Focuses the first control that the focus can go to.
 *
 * @param ids - Elements to try in order, each a control or around some
 */
export default function focusFirstControl(ids: string[]): void {
  for (const id of ids) {
    const element = document.getElementById(id);
    const control = element?.matches(CONTROL_SELECTOR)
      ? element
      : element?.querySelector(CONTROL_SELECTOR);
    if (control instanceof HTMLElement) {
      focusInView(control);
      return;
    }
  }
}
