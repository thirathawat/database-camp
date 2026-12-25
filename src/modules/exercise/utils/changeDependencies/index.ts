import type { Dependencies } from 'modules/exercise/types';
import type { ChangeDependenciesParams } from './types';

/** Applies one change of a learner to a list of dependencies. */
export default function changeDependencies({
  dependencies,
  change,
}: ChangeDependenciesParams): Dependencies {
  if (change.type === 'addDependency') {
    return [...dependencies, { determinants: [''], dependent: '' }];
  }
  if (change.type === 'removeDependency') {
    return dependencies.toSpliced(change.dependency, 1);
  }
  return dependencies.map((old, index) => {
    if (index !== change.dependency) {
      return old;
    }
    switch (change.type) {
      case 'addDeterminant':
        return { ...old, determinants: [...old.determinants, ''] };
      case 'removeDeterminant': {
        const determinants = old.determinants.toSpliced(change.determinant, 1);
        return { ...old, determinants };
      }
      case 'changeDeterminant': {
        const { determinant, text } = change;
        const determinants = old.determinants.with(determinant, text);
        return { ...old, determinants };
      }
      case 'changeDependent':
        return { ...old, dependent: change.text };
    }
  });
}
