import TermFields from 'modules/admin/components/ExerciseEditor/components/TermFields';
import type { Term } from 'modules/admin/components/ExerciseEditor/components/TermFields/types';
import PartList from 'modules/admin/components/PartList';
import * as exerciseLocales from 'modules/exercise/locales';
import * as locales from './locales';
import type { DependencyFieldsProps } from './types';

const createTerm = (): Term => ({ text: '', isGiven: false });

/** Columns that together determine another one. */
export default function DependencyFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: DependencyFieldsProps) {
  const listPath = `${path}.determinants`;

  const handleDeterminantsChange = (determinants: Term[]) => {
    onChange({ ...part, determinants });
  };
  const handleDependentChange = (dependent: Term) => {
    onChange({ ...part, dependent });
  };

  return (
    <>
      <h3>{name}</h3>
      <PartList
        path={listPath}
        parts={part.determinants}
        onChange={handleDeterminantsChange}
        nameOf={exerciseLocales.DETERMINANT_LABEL}
        addLabel={locales.addDeterminant(name)}
        isCompact
        create={createTerm}
        errorMessage={errorOf(listPath)}
      >
        {(props) => (
          <TermFields
            {...props}
            givenLabel={locales.DETERMINANT_GIVEN}
            errorOf={errorOf}
          />
        )}
      </PartList>
      <TermFields
        part={part.dependent}
        path={`${path}.dependent`}
        name={exerciseLocales.DEPENDENT_LABEL}
        givenLabel={locales.DEPENDENT_GIVEN}
        onChange={handleDependentChange}
        errorOf={errorOf}
      />
    </>
  );
}
