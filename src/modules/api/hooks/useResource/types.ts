import type { ResourceStatus } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

export interface UseResourceParams<Data> {
  /** Loads the resource. It may be a new function on every render. */
  load: (signal: AbortSignal) => Promise<Data>;
  /** What is loaded, such as a lesson ID; another one loads afresh. */
  key?: string;
}

/** How the last load of a key ended; a failed reload keeps the data. */
export interface Outcome<Data> {
  key: string;
  data?: Data;
  problem?: Problem;
  /** Which of the reloads asked for this answers. */
  reloadCount: number;
}

/** One resource of a page. */
export type Resource<Data> =
  | { status: ResourceStatus.Loading }
  | {
      status: ResourceStatus.Failed;
      problem: Problem;
      reload: () => void;
      /** Whether it is being loaded again. */
      isReloading: boolean;
    }
  | { status: ResourceStatus.NotFound }
  | {
      status: ResourceStatus.Ready;
      data: Data;
      reload: () => void;
      /** Why loading it again failed; `data` is what was there before. */
      reloadProblem?: Problem;
      /** Whether it is being loaded again. */
      isReloading: boolean;
    };
