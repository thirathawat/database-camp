import type { LoadParams } from 'modules/api/types';

export interface FetchAttemptParams extends LoadParams {
  attemptId: string;
}
