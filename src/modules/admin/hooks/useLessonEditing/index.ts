import { useOutletContext } from 'react-router';
import type { LessonEditing } from './types';

/**
 * Gives a page of the lesson editor the draft that all of them share.
 *
 * @example
 * ```ts
 * const { editor, errorOf } = useLessonEditing()
 * ```
 */
export default function useLessonEditing(): LessonEditing {
  return useOutletContext<LessonEditing>();
}
