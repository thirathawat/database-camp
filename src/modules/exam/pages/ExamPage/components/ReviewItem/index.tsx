import type { MouseEvent } from 'react';
import { questionLabel } from 'modules/exam/locales';
import { ELEMENT_ID } from 'modules/exam/pages/ExamPage/keys';
import { AnswerStatus } from 'modules/exercise/constants';
import { STATUS_LABEL_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { ReviewItemProps } from './types';

export default function ReviewItem({
  checked,
  onOpenQuestion,
}: ReviewItemProps) {
  const { question, number, status, problem } = checked;

  // The question is shown in place, so the address stays as it is.
  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    onOpenQuestion(question.id);
  };

  return (
    <li>
      <a
        id={ELEMENT_ID.reviewItem(number)}
        className={status === AnswerStatus.Unfit ? styles.refused : styles.link}
        href={`#${ELEMENT_ID.question(number)}`}
        onClick={handleClick}
      >
        {questionLabel(number)}: {STATUS_LABEL_MAPPER[status]}
        {status === AnswerStatus.Unfit && ` ${problem?.message}`}
      </a>
    </li>
  );
}
