import { CONTROL_KEY } from 'modules/exercise/keys';
import getEarlierPlaces from 'modules/exercise/utils/getEarlierPlaces';
import type { GetDependencyFocusParams } from './types';

/**
 * Says where the focus goes after a change: to a new part, or after a removal
 * to the part before it or the button that adds.
 *
 * @returns The controls to try, in order; none when the focus stays
 */
export default function getDependencyFocus({
  dependencies,
  change,
}: GetDependencyFocusParams): string[] {
  switch (change.type) {
    case 'addDependency':
      return [CONTROL_KEY.dependency(dependencies.length)];
    case 'removeDependency':
      return [
        ...getEarlierPlaces(change.dependency).map(CONTROL_KEY.dependency),
        CONTROL_KEY.addDependency,
      ];
    case 'addDeterminant': {
      const { dependency } = change;
      const determinant = dependencies[dependency]?.determinants.length ?? 0;
      return [CONTROL_KEY.determinant({ dependency, determinant })];
    }
    case 'removeDeterminant': {
      const { dependency } = change;
      const determinants = getEarlierPlaces(change.determinant).map(
        (determinant) => CONTROL_KEY.determinant({ dependency, determinant }),
      );
      return [...determinants, CONTROL_KEY.addDeterminant(dependency)];
    }
    default:
      return [];
  }
}
