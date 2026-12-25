import BadgeMedal from 'common/components/BadgeMedal';
import EmptyStatus from 'common/components/EmptyStatus';
import Panel from 'common/components/Panel';
import * as locales from './locales';
import styles from './styles.module.css';
import type { BadgeListProps } from './types';

export default function BadgeList({ badges }: BadgeListProps) {
  return (
    <Panel className={styles.panel}>
      <h2>{locales.TITLE}</h2>
      {badges.length === 0 ? (
        <EmptyStatus>
          <p>{locales.NONE}</p> <p>{locales.HOW_TO_EARN}</p>
        </EmptyStatus>
      ) : (
        <ul className={styles.badges}>
          {badges.map((badge) => (
            <li key={badge.examId} className={styles.badge}>
              <BadgeMedal />
              {badge.name}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
