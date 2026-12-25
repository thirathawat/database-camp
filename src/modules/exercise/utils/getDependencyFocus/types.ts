import type { Dependencies } from 'modules/exercise/types';
import type { DependencyChange } from 'modules/exercise/utils/changeDependencies/types';

export interface GetDependencyFocusParams {
  /** The dependencies before the change. */
  dependencies: Dependencies;
  change: DependencyChange;
}
