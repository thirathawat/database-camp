import ProgressDisks from 'common/components/ProgressDisks';
import * as locales from './locales';
import styles from './styles.module.css';
import type { TopicProgressItemProps } from './types';

export default function TopicProgressItem({ topic }: TopicProgressItemProps) {
  return (
    <li className={styles.topic}>
      <ProgressDisks
        className={styles.disks}
        doneCount={topic.completedCount}
        totalCount={topic.activityCount}
      />
      <div>
        <h3>{topic.title}</h3>
        <p>{locales.count(topic.completedCount, topic.activityCount)}</p>
      </div>
    </li>
  );
}
