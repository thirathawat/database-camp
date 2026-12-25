import { generatePath } from 'react-router';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ExamKind, ResourceStatus, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useResource from 'modules/api/hooks/useResource';
import fetchCourse from 'modules/api/services/fetchCourse';
import NextStepLink from 'modules/course/components/NextStepLink';
import { NEXT_STEP_FAILED } from 'modules/course/locales';
import getNextStepLink from 'modules/course/utils/getNextStepLink';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';

/**
 * The orange button after a result: the next step of the course, and after a
 * failed topic exam the first lesson of that topic.
 */
export default function CourseNextStep({ attempt }: ResultProps) {
  const session = useSessionContext();
  const resource = useResource({ load: (signal) => fetchCourse({ signal }) });

  if (session.status !== SessionStatus.SignedIn) {
    return null;
  }
  const course =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;
  const failedTopic =
    attempt.kind === ExamKind.Topic && !attempt.isPassed
      ? course?.topics.find(({ id }) => id === attempt.topicId)
      : undefined;
  const lesson = failedTopic?.lessons[0];
  const step =
    course &&
    (lesson
      ? {
          label: locales.FIRST_LESSON,
          path: generatePath(SitePath.Lesson, { lessonId: lesson.id }),
          title: lesson.title,
        }
      : getNextStepLink({ course, learnerId: session.account.id }));

  // The part stays through every state, and so the focus can stay in it.
  return (
    <div className={styles.step}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={NEXT_STEP_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {step && <NextStepLink {...step} />}
    </div>
  );
}
