import ClosedHint from 'modules/course/pages/ActivityPage/components/ClosedHint';
import LockedHint from 'modules/course/pages/ActivityPage/components/LockedHint';
import OpenedHint from 'modules/course/pages/ActivityPage/components/OpenedHint';
import styles from './styles.module.css';
import type { HintItemProps } from './types';

/** One hint of the list, open, next to open or locked. */
export default function HintItem({
  hint,
  isNext,
  isNew,
  onOpen,
  text,
  ...closed
}: HintItemProps) {
  const { number } = closed;
  const { cost } = hint;
  const handleOpen = () => onOpen(hint);

  return (
    <li className={styles.item}>
      {text !== undefined && (
        <OpenedHint number={number} text={text} isNew={isNew} />
      )}
      {text === undefined && isNext && (
        <ClosedHint {...closed} cost={cost} onOpen={handleOpen} />
      )}
      {text === undefined && !isNext && (
        <LockedHint number={number} cost={cost} />
      )}
    </li>
  );
}
