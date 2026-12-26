import { useOutletContext } from 'react-router';
import type { ExamEditing } from './types';

/**
 * Gives a page of the exam editor the draft that all of them share.
 *
 * @example
 * ```ts
 * const { editor, errorOf } = useExamEditing()
 * ```
 */
export default function useExamEditing(): ExamEditing {
  return useOutletContext<ExamEditing>();
}
