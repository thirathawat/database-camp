import LeaderboardRow from 'modules/account/pages/LeaderboardPage/components/LeaderboardRow';
import styles from './styles.module.css';
import type { LeaderboardListProps } from './types';

/** A list, because the columns of a table have no room for large text. */
export default function LeaderboardList({
  learners,
  viewerId,
}: LeaderboardListProps) {
  return (
    <ol className={styles.list}>
      {learners.map((learner) => (
        <LeaderboardRow
          key={learner.id}
          learner={learner}
          isViewer={learner.id === viewerId}
        />
      ))}
    </ol>
  );
}
