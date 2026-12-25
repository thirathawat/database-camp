import { useParams } from 'react-router';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchLesson from 'modules/api/services/fetchLesson';
import NotFoundNotice from 'modules/course/components/NotFoundNotice';
import useReloadAfterEarlierRequest from 'modules/course/hooks/useReloadAfterEarlierRequest';
import { LESSON_NOT_FOUND } from 'modules/course/locales';
import LessonContent from './components/LessonContent';
import useRememberLesson from './hooks/useRememberLesson';
import * as locales from './locales';
import styles from './styles.module.css';

export default function LessonPage() {
  const { lessonId = '' } = useParams<'lessonId'>();
  useRememberLesson(lessonId);
  const resource = useResource({
    key: lessonId,
    load: (signal) => fetchLesson({ lessonId, signal }),
  });
  useReloadAfterEarlierRequest({
    pageKey: lessonId,
    onReload:
      resource.status === ResourceStatus.Ready ? resource.reload : undefined,
  });

  return (
    <div className={styles.page}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <>
          <h1>{locales.TITLE}</h1>
          <FailedStatus
            message={locales.LOADING_FAILED}
            onRetry={resource.reload}
            isRetrying={resource.isReloading}
          />
        </>
      )}
      {resource.status === ResourceStatus.NotFound && (
        <NotFoundNotice title={LESSON_NOT_FOUND} />
      )}
      {resource.status === ResourceStatus.Ready && (
        <LessonContent lesson={resource.data} />
      )}
    </div>
  );
}
