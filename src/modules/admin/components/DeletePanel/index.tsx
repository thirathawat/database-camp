import { useState } from 'react';
import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import useRevisionRequest from 'modules/admin/hooks/useRevisionRequest';
import * as adminLocales from 'modules/admin/locales';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import formStyles from 'modules/admin/styles/form.module.css';
import explainProblem from 'modules/admin/utils/explainProblem';
import * as locales from './locales';
import type { DeletePanelProps } from './types';

export default function DeletePanel({
  editor,
  note,
  isKept = false,
  onDelete,
}: DeletePanelProps) {
  const [isAsking, setAsking] = useState(false);
  const { revision, content } = editor.saved;
  const { isSending, problem, send, buttonRef } = useRevisionRequest(revision);
  const name = DOCUMENT_NAME_MAPPER[editor.collection];

  // It can be published while the question is open.
  if (isAsking && isKept) {
    setAsking(false);
  }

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
      {problem && (
        <ChangeProblem>
          {explainProblem({ problem, unconfirmed: locales.UNCONFIRMED })}
        </ChangeProblem>
      )}
      {!isKept && (
        <Button
          ref={buttonRef}
          variant="soft"
          workingLabel={isSending ? locales.REMOVING : undefined}
          onClick={handleAsk}
        >
          {locales.remove(name)}
        </Button>
      )}
      {isAsking && (
        <ConfirmDialog
          title={locales.question(
            name,
            adminLocales.nameTitle(name, content.title),
          )}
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
