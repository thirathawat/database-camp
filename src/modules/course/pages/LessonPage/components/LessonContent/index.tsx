import { ExternalLink } from 'lucide-react';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import LessonHeader from 'modules/course/components/LessonHeader';
import LessonNextStep from 'modules/course/components/LessonNextStep';
import { WATCH_VIDEO } from 'modules/course/pages/LessonPage/locales';
import isHttpsUrl from 'modules/course/pages/LessonPage/utils/isHttpsUrl';
import styles from './styles.module.css';
import type { LessonContentProps } from './types';

/** The text of a lesson, its video and the way to its activities. */
export default function LessonContent({ lesson }: LessonContentProps) {
  const { id, topicTitle, title, text, videoUrl, activities } = lesson;

  return (
    <>
      <LessonHeader
        title={title}
        eyebrow={topicTitle}
        lessonId={id}
        activities={activities}
      />
      <Panel className={styles.text}>
        <Markdown>{text}</Markdown>
        {videoUrl && isHttpsUrl(videoUrl) && (
          <a className={styles.video} href={videoUrl}>
            <ExternalLink aria-hidden="true" />
            {WATCH_VIDEO}
          </a>
        )}
      </Panel>
      <LessonNextStep lessonId={id} activities={activities} />
    </>
  );
}
