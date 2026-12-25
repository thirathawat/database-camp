import { useState } from 'react';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchAttempt from 'modules/api/services/fetchAttempt';
import ResultRedirect from 'modules/exam/pages/ExamPage/components/ResultRedirect';
import draftStorage from 'modules/exam/utils/draftStorage';
import type { SavedResultGateProps } from './types';

/**
 * Shows the exam, unless answers that were sent before turn out to be saved:
 * then their result is shown, and the next try is a new attempt.
 */
export default function SavedResultGate({
  learnerId,
  examId,
  children,
}: SavedResultGateProps) {
  const [attemptId] = useState(
    () => draftStorage.load({ learnerId, examId })?.attemptId,
  );
  const resource = useResource<object>({
    load: async (signal) =>
      attemptId ? fetchAttempt({ attemptId, signal }) : {},
  });

  if (!attemptId) {
    return children;
  }
  if (resource.status === ResourceStatus.Loading) {
    return <LoadingStatus />;
  }
  if (resource.status === ResourceStatus.Ready) {
    return (
      <ResultRedirect
        learnerId={learnerId}
        examId={examId}
        attemptId={attemptId}
      />
    );
  }
  return children;
}
