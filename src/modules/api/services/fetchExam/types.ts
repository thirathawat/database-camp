import type { LoadParams } from 'modules/api/types';

export interface FetchExamParams extends LoadParams {
  examId: string;
}
