import EmptyStatus from 'common/components/EmptyStatus';
import Panel from 'common/components/Panel';
import TopicProgressItem from 'modules/account/pages/ProfilePage/components/TopicProgressItem';
import * as locales from './locales';
import styles from './styles.module.css';
import type { TopicProgressListProps } from './types';

export default function TopicProgressList({ topics }: TopicProgressListProps) {
  return (
    <Panel className={styles.panel}>
      <h2>{locales.TITLE}</h2>
      {topics.length === 0 ? (
        <EmptyStatus>{locales.NONE}</EmptyStatus>
      ) : (
        <ul className={styles.topics}>
          {topics.map((topic) => (
            <TopicProgressItem key={topic.id} topic={topic} />
          ))}
        </ul>
      )}
    </Panel>
  );
}
