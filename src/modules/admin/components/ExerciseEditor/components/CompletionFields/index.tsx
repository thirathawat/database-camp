import BlankFields from 'modules/admin/components/ExerciseEditor/components/BlankFields';
import DecoyList from 'modules/admin/components/ExerciseEditor/components/DecoyList';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as locales from './locales';
import type { CompletionFieldsProps } from './types';

const createBlank = () => createExercisePart(ExerciseKind.Completion);

/** Sentences that each miss a word, and words to choose from. */
export default function CompletionFields({
  path,
  value,
  onChange,
  errorOf,
}: CompletionFieldsProps) {
  const listPath = `${path}.blanks`;

  const handleBlanksChange = (blanks: typeof value.blanks) => {
    onChange({ ...value, blanks });
  };
  const handleDecoysChange = (decoys: string[]) => {
    onChange({ ...value, decoys });
  };

  return (
    <>
      <PartList
        path={listPath}
        parts={value.blanks}
        onChange={handleBlanksChange}
        nameOf={adminLocales.blankAt}
        addLabel={locales.ADD}
        create={createBlank}
        errorMessage={errorOf(listPath)}
      >
        {(props) => <BlankFields {...props} errorOf={errorOf} />}
      </PartList>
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
