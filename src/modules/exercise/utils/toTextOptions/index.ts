import type { TextOption } from 'modules/exercise/components/TextSelect/types';

/** Makes choices whose values are the texts themselves. */
export default function toTextOptions(texts: string[]): TextOption[] {
  return texts.map((text) => ({ value: text, label: text }));
}
