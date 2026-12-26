import DecoyList from 'modules/admin/components/ExerciseEditor/components/DecoyList';
import PairFields from 'modules/admin/components/ExerciseEditor/components/PairFields';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as locales from './locales';
import type { MatchingFieldsProps } from './types';

const createPair = () => createExercisePart(ExerciseKind.Matching);

/** Texts and what belongs to each, with choices that belong to none. */
export default function MatchingFields({
  path,
  value,
  onChange,
  errorOf,
}: MatchingFieldsProps) {
  const listPath = `${path}.pairs`;

  const handlePairsChange = (pairs: typeof value.pairs) => {
    onChange({ ...value, pairs });
  };
  const handleDecoysChange = (decoys: string[]) => {
    onChange({ ...value, decoys });
  };

  return (
    <>
      <PartList
        path={listPath}
        parts={value.pairs}
        onChange={handlePairsChange}
        nameOf={adminLocales.pairAt}
        addLabel={locales.ADD}
        create={createPair}
        errorMessage={errorOf(listPath)}
      >
        {(props) => <PairFields {...props} errorOf={errorOf} />}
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
