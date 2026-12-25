import type { Dependencies } from 'modules/exercise/types';

/** One thing a learner does to dependencies. Parts are counted from 0. */
export type DependencyChange =
  | { type: 'addDependency' }
  | { type: 'removeDependency'; dependency: number }
  | { type: 'addDeterminant'; dependency: number }
  | { type: 'removeDeterminant'; dependency: number; determinant: number }
  | {
      type: 'changeDeterminant';
      dependency: number;
      determinant: number;
      text: string;
    }
  | { type: 'changeDependent'; dependency: number; text: string };

export interface ChangeDependenciesParams {
  dependencies: Dependencies;
  change: DependencyChange;
}
