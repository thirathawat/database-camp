import Panel from 'common/components/Panel';
import styles from './styles.module.css';
import type { TopicCardProps } from './types';

/** One topic of the course, as an item of the list of topics. */
export default function TopicCard({ title, summary }: TopicCardProps) {
  return (
    <li className={styles.item}>
      <Panel>
        <h3>{title}</h3>
        <p className={styles.summary}>{summary}</p>
      </Panel>
    </li>
  );
}
