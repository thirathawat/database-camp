import CheckboxField from 'modules/admin/components/CheckboxField';
import DecoyList from 'modules/admin/components/ExerciseEditor/components/DecoyList';
import DependencyFields from 'modules/admin/components/ExerciseEditor/components/DependencyFields';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as exerciseLocales from 'modules/exercise/locales';
import * as locales from './locales';
import type { DependenciesFieldsProps } from './types';

const createDependency = () =>
  createExercisePart(ExerciseKind.FunctionalDependencies);

/** Which columns determine which, and what of that learners have to find. */
export default function DependenciesFields({
  path,
  value,
  onChange,
  errorOf,
}: DependenciesFieldsProps) {
  const listPath = `${path}.dependencies`;

  const handleDependenciesChange = (
    dependencies: typeof value.dependencies,
  ) => {
    onChange({ ...value, dependencies });
  };
  const handleGapsChange = (showsGaps: boolean) => {
    onChange({ ...value, showsGaps });
  };
  const handleDecoysChange = (decoys: string[]) => {
    onChange({ ...value, decoys });
  };

  return (
    <>
      <PartList
        path={listPath}
        parts={value.dependencies}
        onChange={handleDependenciesChange}
        nameOf={exerciseLocales.DEPENDENCY_LABEL}
        addLabel={locales.ADD}
        create={createDependency}
        errorMessage={errorOf(listPath)}
        partErrorOf={errorOf}
      >
        {(props) => <DependencyFields {...props} errorOf={errorOf} />}
      </PartList>
      <CheckboxField
        checked={value.showsGaps}
        rule={locales.GAPS_RULE}
        onChange={handleGapsChange}
      >
        {adminLocales.SHOWS_GAPS}
      </CheckboxField>
      <DecoyList
        path={`${path}.decoys`}
        title={locales.DECOYS}
        decoys={value.decoys}
        onChange={handleDecoysChange}
        errorOf={errorOf}
      />
    </>
  );
}
