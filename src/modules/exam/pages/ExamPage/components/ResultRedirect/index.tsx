import { useEffect } from 'react';
import { generatePath, Navigate } from 'react-router';
import draftStorage from 'modules/exam/utils/draftStorage';
import { SitePath } from 'modules/root/paths';
import type { ResultRedirectProps } from './types';

/** Leaves an exam for a result that is saved, and drops the draft. */
export default function ResultRedirect({
  learnerId,
  examId,
  attemptId,
}: ResultRedirectProps) {
  useEffect(() => {
    draftStorage.remove({ learnerId, examId });
  }, [learnerId, examId]);

  return <Navigate to={generatePath(SitePath.Result, { attemptId })} replace />;
}
