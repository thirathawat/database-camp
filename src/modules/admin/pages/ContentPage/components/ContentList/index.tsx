import ButtonLink from 'common/components/ButtonLink';
import EmptyStatus from 'common/components/EmptyStatus';
import Panel from 'common/components/Panel';
import * as adminLocales from 'modules/admin/locales';
import LessonRows from 'modules/admin/pages/ContentPage/components/LessonRows';
import TopicItem from 'modules/admin/pages/ContentPage/components/TopicItem';
import * as locales from 'modules/admin/pages/ContentPage/locales';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { ContentListProps } from './types';

/** Everything an admin can edit, in the order of learners. */
export default function ContentList({ topics, lessons }: ContentListProps) {
  // Creating a lesson and deleting its topic in the same moment leaves one.
  const lessonsWithoutTopic = lessons.filter(({ content }) =>
    topics.every(({ id }) => id !== content.topicId),
  );

  return (
    <>
      <div className={styles.actions}>
        <ButtonLink variant="soft" to={SitePath.NewLesson}>
          {adminLocales.ADD_LESSON}
        </ButtonLink>
        <ButtonLink variant="soft" to={SitePath.NewTopic}>
          {adminLocales.ADD_TOPIC}
        </ButtonLink>
      </div>
      {lessonsWithoutTopic.length > 0 && (
        <Panel className={styles.group}>
          <h2>{locales.LESSONS_WITHOUT_TOPIC}</h2>
          <LessonRows lessons={lessonsWithoutTopic} />
        </Panel>
      )}
      {topics.length === 0 ? (
        <EmptyStatus>{locales.NO_TOPICS}</EmptyStatus>
      ) : (
        <ul className={styles.topics}>
          {sortByPosition(topics).map((topic) => (
            <TopicItem
              key={topic.id}
              topic={topic}
              lessons={lessons.filter(
                ({ content }) => content.topicId === topic.id,
              )}
            />
          ))}
        </ul>
      )}
    </>
  );
}
