import Character from 'common/components/Character';
import Panel from 'common/components/Panel';
import { score } from 'modules/exam/locales';
import ResultActions from 'modules/exam/pages/ResultPage/components/ResultActions';
import WrongQuestions from 'modules/exam/pages/ResultPage/components/WrongQuestions';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';
import * as locales from './locales';
import styles from './styles.module.css';

export default function PlacementResult({ attempt }: ResultProps) {
  const { recommendedTopics } = attempt;

  return (
    <>
      <h1>{locales.TITLE}</h1>
      <Panel className={styles.verdict} variant="nextStep">
        <Character className={styles.character} mood="smile" />
        {recommendedTopics.length === 0 ? (
          <h2>{locales.NONE_RECOMMENDED}</h2>
        ) : (
          <>
            <h2>{locales.RECOMMENDED}</h2>
            <ul className={styles.topics}>
              {recommendedTopics.map((topic) => (
                <li key={topic.id}>{topic.title}</li>
              ))}
            </ul>
          </>
        )}
        <ResultActions attempt={attempt} />
      </Panel>
      <p>{score(attempt)}</p>
      <WrongQuestions attempt={attempt} />
    </>
  );
}
