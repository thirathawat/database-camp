import TextSelect from 'modules/exercise/components/TextSelect';
import { BLANK_LABEL } from 'modules/exercise/locales';
import { BLANK_IN_SENTENCE } from './locales';
import styles from './styles.module.css';
import type { CompletionSentenceProps } from './types';

export default function CompletionSentence({
  id,
  index,
  blank: { id: blankId, before, after },
  text,
  options,
  onTextChange,
}: CompletionSentenceProps) {
  const label = BLANK_LABEL(index + 1);
  const handleValueChange = (chosen: string) =>
    onTextChange({ blankId, text: chosen });

  return (
    <li className={styles.sentence}>
      {before !== '' && <span>{before}</span>}
      <TextSelect
        id={id}
        className={styles.blank}
        aria-label={BLANK_IN_SENTENCE({ blank: label, before, after })}
        value={text}
        options={options}
        onValueChange={handleValueChange}
      />
      {after !== '' && <span>{after}</span>}
    </li>
  );
}
