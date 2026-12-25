import type { ChangeEvent } from 'react';
import Choice from 'common/components/Choice';
import { Flaw } from 'modules/api/constants';
import ReviewedDiagram from 'modules/exercise/components/ReviewedDiagram';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { NO_FLAW } from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import { FLAWS_FOUND } from './locales';
import { FLAW_LABEL_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { PeerReviewFieldProps } from './types';

export default function PeerReviewField({
  id,
  submission,
  answer,
  onAnswerChange,
}: PeerReviewFieldProps) {
  const { flaws } = answer;
  const handleFlawChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const named = Object.values(Flaw).filter((flaw) =>
      flaw === target.value ? target.checked : flaws?.includes(flaw),
    );
    onAnswerChange({ ...answer, flaws: named.length > 0 ? named : undefined });
  };
  const handleNoFlawChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    onAnswerChange({ ...answer, flaws: target.checked ? [] : undefined });

  return (
    <div className={styles.review}>
      {submission && <ReviewedDiagram diagram={submission.diagram} />}
      <fieldset className={styles.flaws}>
        <legend className={styles.legend}>{FLAWS_FOUND}</legend>
        {Object.values(Flaw).map((flaw, index) => (
          <Choice
            key={flaw}
            id={getControlId({ id, control: CONTROL_KEY.flaw(index) })}
            type="checkbox"
            value={flaw}
            checked={flaws?.includes(flaw) ?? false}
            onChange={handleFlawChange}
          >
            {FLAW_LABEL_MAPPER[flaw]}
          </Choice>
        ))}
        <Choice
          type="checkbox"
          checked={flaws?.length === 0}
          onChange={handleNoFlawChange}
        >
          {NO_FLAW}
        </Choice>
      </fieldset>
    </div>
  );
}
