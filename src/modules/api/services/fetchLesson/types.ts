import type { LoadParams } from 'modules/api/types';

export interface FetchLessonParams extends LoadParams {
  lessonId: string;
}
