import type { WrapNameParams } from './types';

/** Breaks a name after its underscores, or anywhere when a word is too long. */
export default function wrapName({
  name,
  maxLength,
}: WrapNameParams): string[] {
  const words = name
    .split(/(?<=_)/)
    .flatMap((word) => word.match(new RegExp(`.{1,${maxLength}}`, 'gu')) ?? []);
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length <= maxLength) {
      lines[lines.length - 1] = last + word;
    } else {
      lines.push(word);
    }
  }
  return lines;
}
