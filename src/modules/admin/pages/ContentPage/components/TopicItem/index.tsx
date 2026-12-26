import Panel from 'common/components/Panel';
import styles from './styles.module.css';
import type { TopicItemProps } from './types';

export default function TopicItem({ topic }: TopicItemProps) {
  const { title, summary } = topic.content;

  return (
    <li>
      <Panel className={styles.topic}>
        <h2>{title}</h2>
        {summary !== '' && <p className={styles.summary}>{summary}</p>}
      </Panel>
    </li>
  );
}
