import type { ChangeEvent } from 'react';
import SelectField from 'common/components/SelectField';
import SampleFields from 'modules/admin/components/ExerciseEditor/components/SampleFields';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as locales from './locales';
import type { PeerReviewFieldsProps } from './types';

const createSample = () => createExercisePart(ExerciseKind.PeerReview);

/** What the reviewed diagrams are compared with, and some to start with. */
export default function PeerReviewFields({
  path,
  value,
  onChange,
  errorOf,
  earlierActivities,
}: PeerReviewFieldsProps) {
  const solutionPath = `${path}.diagramActivityId`;
  const samplesPath = `${path}.samples`;
  const diagrams = earlierActivities.flatMap(
    ({ id, title, exercise }, index) =>
      exercise?.kind === ExerciseKind.Diagram
        ? [{ id, title, place: adminLocales.activityAt(index + 1) }]
        : [],
  );
  const isKnown = diagrams.some(({ id }) => id === value.diagramActivityId);

  const handleSolutionChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...value, diagramActivityId: target.value });
  };
  const handleSamplesChange = (samples: typeof value.samples) => {
    onChange({ ...value, samples });
  };

  return (
    <>
      <SelectField
        label={locales.SOLUTION}
        name={solutionPath}
        rule={diagrams.length > 0 ? locales.SOLUTION_RULE : locales.NO_DIAGRAM}
        errorMessage={errorOf(solutionPath)}
        value={isKnown ? value.diagramActivityId : ''}
        onChange={handleSolutionChange}
      >
        {!isKnown && <option value="">{locales.CHOOSE_ACTIVITY}</option>}
        {diagrams.map(({ id, title, place }) => (
          <option key={id} value={id}>
            {locales.describeActivity(place, adminLocales.nameActivity(title))}
          </option>
        ))}
      </SelectField>
      <div>
        <h3>{locales.SAMPLES}</h3>
        <p>{locales.SAMPLES_RULE}</p>
      </div>
      <PartList
        path={samplesPath}
        parts={value.samples}
        onChange={handleSamplesChange}
        nameOf={adminLocales.sampleAt}
        addLabel={locales.ADD_SAMPLE}
        create={createSample}
        errorMessage={errorOf(samplesPath)}
      >
        {(props) => <SampleFields {...props} errorOf={errorOf} />}
      </PartList>
    </>
  );
}
