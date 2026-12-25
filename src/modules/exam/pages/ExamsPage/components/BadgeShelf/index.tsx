import { generatePath, Link } from 'react-router';
import BadgeMedal from 'common/components/BadgeMedal';
import Panel from 'common/components/Panel';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';
import type { BadgeShelfProps } from './types';

/**
 * Badges of the exams that are published. A badge of a withdrawn exam is only
 * on the profile.
 */
export default function BadgeShelf({ exams, learnerId }: BadgeShelfProps) {
  const earned = exams.filter((exam) => exam.isPassed && exam.badgeName);

  return (
    <Panel className={styles.panel}>
      <h2>{locales.TITLE}</h2>
      {earned.length === 0 ? (
        <p>{locales.HOW_TO_EARN}</p>
      ) : (
        <ul className={styles.badges}>
          {earned.map((exam) => (
            <li key={exam.id} className={styles.badge}>
              <BadgeMedal />
              {exam.badgeName}
            </li>
          ))}
        </ul>
      )}
      <Link
        className={styles.profile}
        to={generatePath(SitePath.Profile, { learnerId })}
      >
        {locales.ALL_ON_PROFILE}
      </Link>
    </Panel>
  );
}
