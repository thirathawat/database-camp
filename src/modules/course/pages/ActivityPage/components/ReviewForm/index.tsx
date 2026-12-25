import { useState, type ReactNode } from 'react';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { RefusalCode, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchSubmission from 'modules/api/services/fetchSubmission';
import type { Problem } from 'modules/api/types';
import useReloadAfterEarlierRequest from 'modules/course/hooks/useReloadAfterEarlierRequest';
import AnswerForm from 'modules/course/pages/ActivityPage/components/AnswerForm';
import OwnDiagramNotice from 'modules/course/pages/ActivityPage/components/OwnDiagramNotice';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import styles from './styles.module.css';
import type { ReviewFormProps } from './types';

/** A peer review, which begins with the diagram to look at. */
export default function ReviewForm({
  diagramActivityId,
  onReload,
  isReloading,
  onRefusal,
  ...form
}: ReviewFormProps) {
  const activityId = form.activity.id;
  // NOTE: A diagram not found offers no reload, so another key asks again.
  const [retryCount, setRetryCount] = useState(0);
  const resource = useResource({
    key: `${activityId}/${retryCount}`,
    load: (signal) => fetchSubmission({ activityId, signal }),
  });
  const [goneId, setGoneId] = useState<string>();
  // NOTE: Your own diagram may still have been on its way when this one was
  // asked for. A diagram on screen stays, with what is marked.
  useReloadAfterEarlierRequest({
    pageKey: activityId,
    onReload:
      resource.status === ResourceStatus.Failed ? resource.reload : undefined,
  });
  // NOTE: With another key it loads afresh; the failure stays meanwhile, busy.
  const isAskingAgain =
    retryCount > 0 && resource.status === ResourceStatus.Loading;
  // NOTE: The part stays through every state, and so the focus can stay in it.
  const renderPart = (content: ReactNode) => (
    <div className={styles.review}>{content}</div>
  );

  if (resource.status === ResourceStatus.NotFound || isAskingAgain) {
    const handleRetry = () => {
      setRetryCount((count) => count + 1);
      onReload();
    };
    return renderPart(
      <FailedStatus
        message={locales.REVIEW_CHANGED}
        onRetry={handleRetry}
        isRetrying={isAskingAgain || isReloading}
      />,
    );
  }
  if (resource.status === ResourceStatus.Loading) {
    return renderPart(<LoadingStatus />);
  }
  if (resource.status === ResourceStatus.Failed) {
    return renderPart(
      resource.problem.code === RefusalCode.ReviewClosed ? (
        <OwnDiagramNotice
          lessonId={form.lessonId}
          activityId={diagramActivityId}
        />
      ) : (
        <FailedStatus
          message={locales.DIAGRAM_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      ),
    );
  }

  const { data: submission, reload, reloadProblem } = resource;
  const handleRefusal = (code: Problem['code']) => {
    if (code === RefusalCode.SubmissionGone) {
      setGoneId(submission.id);
      reload();
    }
    onRefusal(code);
  };

  return renderPart(
    <>
      {reloadProblem && (
        <FailedStatus
          message={locales.NEW_DIAGRAM_FAILED}
          onRetry={reload}
          isRetrying={resource.isReloading}
        />
      )}
      <p role="status">
        {goneId && goneId !== submission.id && locales.ANOTHER_DIAGRAM}
      </p>
      <AnswerForm {...form} submission={submission} onRefusal={handleRefusal} />
    </>,
  );
}
