import type { FitTextParams } from './types';

/**
 * Keeps a text that is still offered, and otherwise leaves the part empty. A
 * text that the exercise writes in the place stands there, offered or not.
 */
export default function fitText({
  text,
  offered,
  given,
}: FitTextParams): string {
  if (given) {
    return given;
  }
  return text && offered.includes(text) ? text : '';
}
