import type { LoadParams } from 'modules/api/types';

export interface FetchSubmissionParams extends LoadParams {
  activityId: string;
}
