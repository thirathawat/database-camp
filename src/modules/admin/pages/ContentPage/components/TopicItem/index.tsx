import { generatePath } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import Panel from 'common/components/Panel';
import * as adminLocales from 'modules/admin/locales';
import ExamRows from 'modules/admin/pages/ContentPage/components/ExamRows';
import LessonRows from 'modules/admin/pages/ContentPage/components/LessonRows';
import * as locales from 'modules/admin/pages/ContentPage/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { TopicItemProps } from './types';

/** A topic with what is in it. */
export default function TopicItem({ topic, lessons, exams }: TopicItemProps) {
  const { title } = topic.content;

  return (
    <li>
      <Panel className={styles.topic}>
        <div className={styles.header}>
          <h2>{title}</h2>
          <ButtonLink
            variant="soft"
            to={generatePath(SitePath.Topic, { topicId: topic.id })}
            aria-label={adminLocales.editTopic(title)}
          >
            {adminLocales.EDIT_TOPIC}
          </ButtonLink>
        </div>
        {lessons.length + exams.length === 0 && (
          <p className={styles.empty}>{locales.TOPIC_EMPTY}</p>
        )}
        <LessonRows lessons={lessons} />
        <ExamRows exams={exams} />
      </Panel>
    </li>
  );
}
