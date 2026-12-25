import type { LoadParams } from 'modules/api/types';

export interface FetchProfileParams extends LoadParams {
  learnerId: string;
}
