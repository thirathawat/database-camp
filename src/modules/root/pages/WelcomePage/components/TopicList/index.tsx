import { useId } from 'react';
import TopicCard from 'modules/root/pages/WelcomePage/components/TopicCard';
import { TOPICS, WHAT_YOU_LEARN } from './locales';
import styles from './styles.module.css';

/** What the course covers, in its order. */
export default function TopicList() {
  const titleId = useId();

  return (
    <section className={styles.topics} aria-labelledby={titleId}>
      <h2 id={titleId}>{WHAT_YOU_LEARN}</h2>
      <ol className={styles.list}>
        {TOPICS.map(({ title, summary }) => (
          <TopicCard key={title} title={title} summary={summary} />
        ))}
      </ol>
    </section>
  );
}
