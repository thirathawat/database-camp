import Panel from 'common/components/Panel';
import WrongQuestion from 'modules/exam/pages/ResultPage/components/WrongQuestion';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';
import * as locales from './locales';
import styles from './styles.module.css';

export default function WrongQuestions({ attempt }: ResultProps) {
  const wrong = attempt.questions
    .map((question, index) => ({ question, number: index + 1 }))
    .filter(({ question }) => !question.isCorrect);

  if (wrong.length === 0) {
    return <p>{locales.NONE}</p>;
  }
  return (
    <Panel className={styles.panel}>
      <h2>{locales.TITLE}</h2>
      <ul className={styles.questions}>
        {wrong.map(({ question, number }) => (
          <WrongQuestion
            key={question.id}
            question={question}
            number={number}
          />
        ))}
      </ul>
    </Panel>
  );
}
