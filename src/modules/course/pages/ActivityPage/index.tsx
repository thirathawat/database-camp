import { useState } from 'react';
import { useParams } from 'react-router';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchLesson from 'modules/api/services/fetchLesson';
import NotFoundNotice from 'modules/course/components/NotFoundNotice';
import { RequestKind } from 'modules/course/constants';
import useExclusiveRequest from 'modules/course/hooks/useExclusiveRequest';
import useReloadAfterEarlierRequest from 'modules/course/hooks/useReloadAfterEarlierRequest';
import { LESSON_NOT_FOUND } from 'modules/course/locales';
import ActivityView from './components/ActivityView';
import * as locales from './locales';
import styles from './styles.module.css';
import type { GoneActivity } from './types';

export default function ActivityPage() {
  const { lessonId = '', activityId = '' } = useParams<
    'lessonId' | 'activityId'
  >();
  const requests = useExclusiveRequest();
  const pageKey = `${lessonId}/${activityId}`;
  const resource = useResource({
    key: pageKey,
    load: (signal) => fetchLesson({ lessonId, signal }),
  });
  useReloadAfterEarlierRequest({
    pageKey,
    onReload:
      resource.status === ResourceStatus.Ready ? resource.reload : undefined,
  });
  const lesson =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;
  const activity = lesson?.activities.find(({ id }) => id === activityId);
  const [gone, setGone] = useState<GoneActivity>();
  const [seenLesson, setSeenLesson] = useState(lesson);
  if (lesson !== seenLesson) {
    setSeenLesson(lesson);
    // NOTE: The lesson just loaded has the activity, so it is not gone now.
    if (activity) {
      setGone(undefined);
    }
  }
  const wasFoundGone = gone?.pageKey === pageKey;
  const note =
    wasFoundGone && gone.wasAnswerRefused
      ? locales.ANSWER_NOT_COUNTED
      : undefined;

  const handleActivityGone = (requestKind: RequestKind) =>
    setGone((earlier) => ({
      pageKey,
      // NOTE: A hint refused after an answer does not get that answer counted.
      wasAnswerRefused:
        requestKind === RequestKind.Answer ||
        (earlier?.pageKey === pageKey && earlier.wasAnswerRefused),
    }));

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
        <NotFoundNotice
          title={LESSON_NOT_FOUND}
          note={note}
          shouldFocusTitle={wasFoundGone}
        />
      )}
      {resource.status === ResourceStatus.Ready && !activity && (
        <NotFoundNotice
          title={locales.ACTIVITY_NOT_FOUND}
          note={note}
          shouldFocusTitle={wasFoundGone}
        />
      )}
      {resource.status === ResourceStatus.Ready && activity && (
        <ActivityView
          lesson={resource.data}
          activity={activity}
          requests={requests}
          onReload={resource.reload}
          onActivityGone={handleActivityGone}
          reloadProblem={resource.reloadProblem}
          isReloading={resource.isReloading}
        />
      )}
    </div>
  );
}
