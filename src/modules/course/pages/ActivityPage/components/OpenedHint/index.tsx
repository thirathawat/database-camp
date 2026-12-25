import { useLayoutEffect, useRef } from 'react';
import Markdown from 'common/components/Markdown';
import { hintName } from 'modules/course/pages/ActivityPage/locales';
import focusUnlessMovedOn from 'modules/course/utils/focusUnlessMovedOn';
import styles from './styles.module.css';
import type { OpenedHintProps } from './types';

/** A hint the learner has paid for, or got for free. */
export default function OpenedHint({ number, text, isNew }: OpenedHintProps) {
  const hintRef = useRef<HTMLDivElement>(null);

  // NOTE: The button that opened it is gone, and the focus would go with it.
  useLayoutEffect(() => {
    if (isNew) {
      focusUnlessMovedOn({ target: hintRef.current });
    }
  }, [isNew]);

  return (
    <div className={styles.hint} ref={hintRef} tabIndex={-1}>
      <h3>{hintName(number)}</h3>
      <Markdown>{text}</Markdown>
    </div>
  );
}
