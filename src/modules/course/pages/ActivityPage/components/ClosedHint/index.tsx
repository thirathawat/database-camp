import { useLayoutEffect, useRef, useState } from 'react';
import Button from 'common/components/Button';
import { RefusalCode } from 'modules/api/constants';
import ConfirmHintDialog from 'modules/course/pages/ActivityPage/components/ConfirmHintDialog';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import focusUnlessMovedOn from 'modules/course/utils/focusUnlessMovedOn';
import { WORKING_LABEL_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { ClosedHintProps } from './types';

/** The next hint to open: what it costs, and what became of the last try. */
export default function ClosedHint({
  number,
  cost,
  points,
  onOpen,
  failureCode,
  pendingKind,
}: ClosedHintProps) {
  /** The cost the question on screen asks about. */
  const [askedCost, setAskedCost] = useState<number>();
  const refusalRef = useRef<HTMLParagraphElement>(null);
  const isRefused = failureCode === RefusalCode.HintUnaffordable;
  // NOTE: The server never charges twice, so another try needs no question.
  const isRetry = failureCode !== undefined && !isRefused;
  // NOTE: Points earned since may cover it, and then the refusal is over.
  const isUnaffordable = isRefused && cost > points;
  const hasButton = isRetry || cost <= points;

  // NOTE: The refusal takes the button away, and the focus would go with it.
  useLayoutEffect(() => {
    if (isUnaffordable) {
      focusUnlessMovedOn({ target: refusalRef.current });
    }
  }, [isUnaffordable]);

  // NOTE: A question about another cost is over, also if the cost comes back.
  if (askedCost !== undefined && askedCost !== cost) {
    setAskedCost(undefined);
  }

  const handleOpenClick = () => {
    if (isRetry || cost === 0) {
      onOpen();
      return;
    }
    setAskedCost(cost);
  };
  const handleClose = () => setAskedCost(undefined);
  const handleConfirm = () => {
    setAskedCost(undefined);
    onOpen();
  };

  return (
    <div className={styles.hint}>
      <h3>{locales.hintName(number)}</h3>
      <p className={styles.cost}>
        {cost > 0 ? locales.hintCost({ cost, points }) : locales.FREE_HINT}
      </p>
      {isRetry && <p role="alert">{locales.HINT_NOT_OPENED}</p>}
      {isUnaffordable && (
        <p ref={refusalRef} role="alert" tabIndex={-1}>
          {locales.HINT_UNAFFORDABLE}
        </p>
      )}
      {hasButton ? (
        <Button
          className={styles.open}
          variant="soft"
          workingLabel={pendingKind && WORKING_LABEL_MAPPER[pendingKind]}
          onClick={handleOpenClick}
        >
          {isRetry ? locales.retryHint(number) : locales.openHintName(number)}
        </Button>
      ) : (
        <p className={styles.short}>{locales.NOT_ENOUGH}</p>
      )}
      {askedCost === cost && (
        <ConfirmHintDialog
          number={number}
          cost={cost}
          points={points}
          onConfirm={handleConfirm}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
