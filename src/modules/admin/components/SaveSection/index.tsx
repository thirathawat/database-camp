import Button from 'common/components/Button';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import useRevealedButton from 'modules/admin/hooks/useRevealedButton';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import explainProblem from 'modules/admin/utils/explainProblem';
import ConflictNotice from './components/ConflictNotice';
import * as locales from './locales';
import { NOTICE_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { SaveSectionProps } from './types';

/** The end of a form that saves a document. */
export default function SaveSection({
  editor,
  isSticky = false,
}: SaveSectionProps) {
  const { saved, hasChanges, isSaving, problem, hasConflict, notice } = editor;
  const submitRef = useRevealedButton(problem);
  const name = DOCUMENT_NAME_MAPPER[editor.collection];

  return (
    <>
      {hasConflict && (
        <ConflictNotice name={name} onDiscard={editor.openLatest} />
      )}
      {problem && (
        <ChangeProblem>
          {explainProblem({ problem, unconfirmed: locales.UNCONFIRMED })}
        </ChangeProblem>
      )}
      <div
        className={`${styles.save} ${isSticky && hasChanges && !hasConflict ? styles.sticky : ''}`}
      >
        {!hasConflict && (
          <>
            <Button
              ref={submitRef}
              type="submit"
              workingLabel={isSaving ? locales.SAVING : undefined}
            >
              {locales.save(name)}
            </Button>
            {hasChanges && !isSaving && (
              <p>
                {saved.isPublished ? locales.UNSAVED_LIVE : locales.UNSAVED}
              </p>
            )}
          </>
        )}
        <p role="status">
          {!hasChanges && notice && NOTICE_MAPPER[notice](name)}
        </p>
      </div>
    </>
  );
}
