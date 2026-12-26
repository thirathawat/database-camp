import { useState } from 'react';
import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import useRevisionRequest from 'modules/admin/hooks/useRevisionRequest';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import formStyles from 'modules/admin/styles/form.module.css';
import explainProblem from 'modules/admin/utils/explainProblem';
import { DRAFT_TEXTS, LIVE_TEXTS } from './constants';
import * as locales from './locales';
import type { PublicationPanelProps } from './types';

/** Shows a saved document to learners, or hides it from them. */
export default function PublicationPanel({
  editor,
  note,
}: PublicationPanelProps) {
  const [isAsking, setAsking] = useState(false);
  const [isChanged, setChanged] = useState(false);
  const { revision, isPublished, content } = editor.saved;
  const { isSending, problem, send, buttonRef } = useRevisionRequest(revision);
  const name = DOCUMENT_NAME_MAPPER[editor.collection];

  const texts = isPublished ? LIVE_TEXTS : DRAFT_TEXTS;
  const canChange = isPublished || !(editor.hasChanges || editor.isSaving);

  // Another change can withdraw it while the question is open.
  if (isAsking && !isPublished) {
    setAsking(false);
  }

  const change = async (next: boolean) => {
    setChanged(false);
    const failure = await send(() => editor.setPublished(next));
    setChanged(!failure);
  };
  const handlePublish = () => change(true);
  const handleWithdraw = () => {
    setAsking(false);
    void change(false);
  };
  const handleAsk = () => setAsking(true);
  const handleKeep = () => setAsking(false);

  return (
    <Panel className={formStyles.form}>
      <h2>{locales.TITLE}</h2>
      <p>{texts.state(name)}</p>
      {note && <p>{note}</p>}
      {problem && !problem.problems && (
        <ChangeProblem>
          {explainProblem({
            problem,
            unconfirmed: texts.unconfirmed,
          })}
        </ChangeProblem>
      )}
      {canChange ? (
        <Button
          ref={buttonRef}
          variant="soft"
          workingLabel={isSending ? texts.working : undefined}
          onClick={isPublished ? handleAsk : handlePublish}
        >
          {texts.action(name)}
        </Button>
      ) : (
        <p>{locales.SAVE_FIRST}</p>
      )}
      <p role="status">{isChanged && texts.changed(name)}</p>
      {isAsking && (
        <ConfirmDialog
          title={locales.question(name, content.title)}
          confirmLabel={locales.withdraw(name)}
          closeLabel={locales.KEEP}
          onConfirm={handleWithdraw}
          onClose={handleKeep}
        >
          {note ? `${locales.effect(name)} ${note}` : locales.effect(name)}
        </ConfirmDialog>
      )}
    </Panel>
  );
}
