import ButtonLink from 'common/components/ButtonLink';
import Panel from 'common/components/Panel';
import { SitePath } from 'modules/root/paths';
import TopicList from './components/TopicList';
import TrialExercise from './components/TrialExercise';
import { PROMISE, START, TITLE_END, TITLE_START } from './locales';
import styles from './styles.module.css';

/** What a person without an account sees first. */
export default function WelcomePage() {
  return (
    <div className={styles.page}>
      <Panel className={styles.hero} variant="nextStep">
        <div className={styles.pitch}>
          <h1>
            <span className={styles.phrase}>{TITLE_START}</span>{' '}
            <span className={styles.phrase}>{TITLE_END}</span>
          </h1>
          <p className={styles.promise}>{PROMISE}</p>
          <ButtonLink variant="nextStep" to={SitePath.Register}>
            {START}
          </ButtonLink>
        </div>
        <TrialExercise />
      </Panel>
      <TopicList />
    </div>
  );
}
