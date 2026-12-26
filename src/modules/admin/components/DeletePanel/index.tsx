import { useState } from 'react';
import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import useRevealedButton from 'modules/admin/hooks/useRevealedButton';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import formStyles from 'modules/admin/styles/form.module.css';
import explainProblem from 'modules/admin/utils/explainProblem';
import { RefusalCode } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import * as locales from './locales';
import type { DeletePanelProps } from './types';

export default function DeletePanel({
  editor,
  note,
  onDelete,
}: DeletePanelProps) {
  const [isAsking, setAsking] = useState(false);
  const { isSending, problem, send } = useRequest();
  const buttonRef = useRevealedButton(problem);
  const { revision, content } = editor.saved;
  const [failed, setFailed] = useState({ problem, revision });
  // NOTE: A save can land before the refusal does, so the revision is the one
  // at which the problem comes up.
  if (failed.problem !== problem) {
    setFailed({ problem, revision });
  }
  const name = DOCUMENT_NAME_MAPPER[editor.collection];

  const handleAsk = () => setAsking(true);
  const handleKeep = () => setAsking(false);
  const handleConfirm = async () => {
    setAsking(false);
    const failure = await send(editor.remove);
    if (!failure) {
      onDelete();
    }
  };

  return (
    <Panel className={formStyles.form}>
      <h2>{locales.title(name)}</h2>
      <p>{note}</p>
      {problem && failed.revision === revision && (
        <ChangeProblem>
          {problem.code === RefusalCode.RevisionChanged
            ? locales.OUTDATED
            : explainProblem({ problem, unconfirmed: locales.UNCONFIRMED })}
        </ChangeProblem>
      )}
      <Button
        ref={buttonRef}
        variant="soft"
        workingLabel={isSending ? locales.REMOVING : undefined}
        onClick={handleAsk}
      >
        {locales.remove(name)}
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={locales.question(name, content.title)}
          confirmLabel={locales.confirm(name)}
          closeLabel={locales.KEEP}
          onConfirm={handleConfirm}
          onClose={handleKeep}
        >
          {locales.FINAL}
        </ConfirmDialog>
      )}
    </Panel>
  );
}
