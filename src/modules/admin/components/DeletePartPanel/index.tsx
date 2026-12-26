import { useState } from 'react';
import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import formStyles from 'modules/admin/styles/form.module.css';
import * as locales from './locales';
import type { DeletePartPanelProps } from './types';

/** Takes a part with a page of its own out of the draft of its document. */
export default function DeletePartPanel({
  kind,
  name,
  collection,
  onDelete,
}: DeletePartPanelProps) {
  const [isAsking, setAsking] = useState(false);
  const documentName = DOCUMENT_NAME_MAPPER[collection];
  const note = locales.note(kind, documentName);

  const handleAsk = () => setAsking(true);
  const handleKeep = () => setAsking(false);

  return (
    <Panel className={formStyles.form}>
      <h2>{locales.title(kind)}</h2>
      <p>{note}</p>
      <Button variant="soft" onClick={handleAsk}>
        {locales.remove(kind)}
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={locales.question(kind, name)}
          confirmLabel={locales.confirm(documentName)}
          closeLabel={locales.KEEP}
          onConfirm={onDelete}
          onClose={handleKeep}
        >
          {note}
        </ConfirmDialog>
      )}
    </Panel>
  );
}
