import { generatePath, Link } from 'react-router';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import * as accountLocales from 'modules/account/locales';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';
import type { LeaderboardRowProps } from './types';

export default function LeaderboardRow({
  learner,
  isViewer,
}: LeaderboardRowProps) {
  return (
    <li className={`${styles.row} ${isViewer ? styles.viewer : ''}`}>
      <span className={styles.rank}>
        <span className={hiddenStyles.visuallyHidden}>{locales.RANK} </span>
        {learner.rank}
      </span>
      <span className={styles.name}>
        <Link
          className={styles.link}
          to={generatePath(SitePath.Profile, { learnerId: learner.id })}
        >
          {learner.name}
        </Link>
        {isViewer && ` ${locales.YOU}`}
      </span>
      <span className={styles.points}>
        {accountLocales.points(learner.points)}
      </span>
    </li>
  );
}
