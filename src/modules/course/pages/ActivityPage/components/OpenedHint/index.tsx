import Markdown from 'common/components/Markdown';
import takeLostFocus from 'common/utils/takeLostFocus';
import { hintName } from 'modules/course/pages/ActivityPage/locales';
import styles from './styles.module.css';
import type { OpenedHintProps } from './types';

/** A hint the learner has paid for, or got for free. */
export default function OpenedHint({ number, text, isNew }: OpenedHintProps) {
  return (
    // NOTE: The button that opened it is gone, and the focus would go with it.
    <div
      className={styles.hint}
      ref={isNew ? takeLostFocus : undefined}
      tabIndex={-1}
    >
      <h3>{hintName(number)}</h3>
      <Markdown>{text}</Markdown>
    </div>
  );
}
