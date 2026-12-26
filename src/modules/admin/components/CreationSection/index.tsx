import Button from 'common/components/Button';
import { RETRY } from 'common/locales';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import useRevealedButton from 'modules/admin/hooks/useRevealedButton';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import explainProblem from 'modules/admin/utils/explainProblem';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import * as locales from './locales';
import type { CreationSectionProps } from './types';

/** The end of a form that creates a document. */
export default function CreationSection({
  collection,
  label,
  isSending,
  problem,
}: CreationSectionProps) {
  const submitRef = useRevealedButton(problem);
  const isUnconfirmed = problem !== undefined && isOutcomeUnknown(problem);

  return (
    <>
      {problem && (
        <ChangeProblem>
          {explainProblem({
            problem,
            unconfirmed: locales.unconfirmed(DOCUMENT_NAME_MAPPER[collection]),
          })}
        </ChangeProblem>
      )}
      <Button
        ref={submitRef}
        type="submit"
        workingLabel={isSending ? locales.CREATING : undefined}
      >
        {isUnconfirmed ? RETRY : label}
      </Button>
    </>
  );
}
