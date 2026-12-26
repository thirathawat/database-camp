import OptionFields from 'modules/admin/components/ExerciseEditor/components/OptionFields';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as locales from './locales';
import type { MultipleChoiceFieldsProps } from './types';

const createOption = () => createExercisePart(ExerciseKind.MultipleChoice);

/** The options of a question and which of them are right. */
export default function MultipleChoiceFields({
  path,
  value,
  onChange,
  errorOf,
}: MultipleChoiceFieldsProps) {
  const listPath = `${path}.options`;

  const handleOptionsChange = (options: typeof value.options) => {
    onChange({ ...value, options });
  };

  return (
    <>
      <p>{locales.SEVERAL}</p>
      <PartList
        path={listPath}
        parts={value.options}
        onChange={handleOptionsChange}
        nameOf={adminLocales.optionAt}
        addLabel={locales.ADD}
        create={createOption}
        errorMessage={errorOf(listPath)}
      >
        {(props) => <OptionFields {...props} errorOf={errorOf} />}
      </PartList>
    </>
  );
}
