import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import Button from 'common/components/Button';
import ButtonLink from 'common/components/ButtonLink';
import useFocusHandover from 'common/hooks/useFocusHandover';
import focusUnlessMovedOn from 'common/utils/focusUnlessMovedOn';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import useRequest from 'modules/api/hooks/useRequest';
import * as locales from './locales';
import { DISCARD_PROBLEM_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { ConflictNoticeProps } from './types';

/** Takes the place of the save button once somebody else changed the document. */
export default function ConflictNotice({
  name,
  onDiscard,
}: ConflictNoticeProps) {
  const { pathname } = useLocation();
  const [isAsking, setAsking] = useState(false);
  const { isSending, problem, send } = useRequest();
  const ref = useRef<HTMLDivElement>(null);
  useFocusHandover(ref);

  useEffect(() => {
    focusUnlessMovedOn({
      target: ref.current,
      origin: ref.current?.closest('form') ?? null,
    });
  }, []);

  const handleAsk = () => setAsking(true);
  const handleKeep = () => setAsking(false);
  const handleDiscard = () => {
    setAsking(false);
    void send(onDiscard);
  };

  return (
    <div className={styles.conflict} ref={ref} tabIndex={-1}>
      <ChangeProblem>{locales.title(name)}</ChangeProblem>
      <p>{locales.NEXT_STEP}</p>
      {problem && (
        <ChangeProblem>
          {DISCARD_PROBLEM_MAPPER[problem.code] ?? locales.DISCARD_FAILED}
        </ChangeProblem>
      )}
      <div className={styles.actions}>
        <ButtonLink variant="soft" to={pathname} target="_blank">
          {locales.OPEN_LATEST}
        </ButtonLink>
        <Button
          variant="soft"
          workingLabel={isSending ? locales.DISCARDING : undefined}
          onClick={handleAsk}
        >
          {locales.DISCARD}
        </Button>
      </div>
      {isAsking && (
        <ConfirmDialog
          title={locales.DISCARD_TITLE}
          confirmLabel={locales.CONFIRM_DISCARD}
          closeLabel={locales.KEEP}
          onConfirm={handleDiscard}
          onClose={handleKeep}
        >
          {locales.DISCARD_LOSS}
        </ConfirmDialog>
      )}
    </div>
  );
}
