import ButtonLink from 'common/components/ButtonLink';
import EmptyStatus from 'common/components/EmptyStatus';
import Panel from 'common/components/Panel';
import * as adminLocales from 'modules/admin/locales';
import ExamRows from 'modules/admin/pages/ContentPage/components/ExamRows';
import LessonRows from 'modules/admin/pages/ContentPage/components/LessonRows';
import TopicItem from 'modules/admin/pages/ContentPage/components/TopicItem';
import * as locales from 'modules/admin/pages/ContentPage/locales';
import type { ExamDocument, LessonDocument } from 'modules/admin/types';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import { ExamKind } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { ContentListProps } from './types';

/** Everything an admin can edit, in the order of learners. */
export default function ContentList({
  topics,
  lessons,
  exams,
}: ContentListProps) {
  const isWithoutTopic = ({ content }: LessonDocument | ExamDocument) =>
    topics.every(({ id }) => id !== content.topicId);
  // Creating one and deleting its topic in the same moment leaves it.
  const lessonsWithoutTopic = lessons.filter(isWithoutTopic);
  const topicExams = exams.filter(
    ({ content }) => content.kind === ExamKind.Topic,
  );
  const examsWithoutTopic = topicExams.filter(isWithoutTopic);
  const courseExams = exams.filter(
    ({ content }) => content.kind !== ExamKind.Topic,
  );

  return (
    <>
      <div className={styles.actions}>
        <ButtonLink variant="soft" to={SitePath.NewLesson}>
          {adminLocales.ADD_LESSON}
        </ButtonLink>
        <ButtonLink variant="soft" to={SitePath.NewExam}>
          {adminLocales.ADD_EXAM}
        </ButtonLink>
        <ButtonLink variant="soft" to={SitePath.NewTopic}>
          {adminLocales.ADD_TOPIC}
        </ButtonLink>
      </div>
      {lessonsWithoutTopic.length + examsWithoutTopic.length > 0 && (
        <Panel className={styles.group}>
          <h2>{locales.WITHOUT_TOPIC}</h2>
          <LessonRows lessons={lessonsWithoutTopic} />
          <ExamRows exams={examsWithoutTopic} />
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
              exams={topicExams.filter(
                ({ content }) => content.topicId === topic.id,
              )}
            />
          ))}
        </ul>
      )}
      {courseExams.length > 0 && (
        <Panel className={styles.group}>
          <h2>{locales.COURSE_EXAMS}</h2>
          <ExamRows exams={courseExams} />
        </Panel>
      )}
    </>
  );
}
