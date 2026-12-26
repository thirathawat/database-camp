import { useState } from 'react';
import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import * as locales from './locales';
import type { DeleteActivityPanelProps } from './types';

/** Takes an activity out of the draft of its lesson. */
export default function DeleteActivityPanel({
  title,
  onDelete,
}: DeleteActivityPanelProps) {
  const [isAsking, setAsking] = useState(false);

  const handleAsk = () => setAsking(true);
  const handleKeep = () => setAsking(false);

  return (
    <Panel className={formStyles.form}>
      <h2>{locales.TITLE}</h2>
      <p>{locales.NOTE}</p>
      <Button variant="soft" onClick={handleAsk}>
        {locales.REMOVE}
      </Button>
      {isAsking && (
        <ConfirmDialog
          title={locales.question(adminLocales.nameActivity(title))}
          confirmLabel={locales.CONFIRM}
          closeLabel={locales.KEEP}
          onConfirm={onDelete}
          onClose={handleKeep}
        >
          {locales.NOTE}
        </ConfirmDialog>
      )}
    </Panel>
  );
}
