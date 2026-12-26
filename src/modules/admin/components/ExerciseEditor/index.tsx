import { useState, type ChangeEvent } from 'react';
import SelectField from 'common/components/SelectField';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import { EXERCISE_KIND_MAPPER } from 'modules/admin/mappers';
import createExercise from 'modules/admin/utils/createExercise';
import holdsText from 'modules/admin/utils/holdsText';
import { ExerciseKind } from 'modules/api/constants';
import KindFields from './components/KindFields';
import * as locales from './locales';
import { TASK_MAPPER } from './mappers';
import type { ExerciseEditorProps } from './types';

/** Chooses the kind of an exercise and fills it in, with its solution. */
export default function ExerciseEditor({
  path,
  value,
  onChange,
  errorOf,
  earlierActivities,
}: ExerciseEditorProps) {
  const [askedKind, setAskedKind] = useState<ExerciseKind>();
  const kinds = Object.values(ExerciseKind).filter(
    (kind) => earlierActivities || kind !== ExerciseKind.PeerReview,
  );

  const handleKindChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const kind = kinds.find((other) => other === target.value);
    if (!kind) {
      return;
    }
    if (value && holdsText(value)) {
      setAskedKind(kind);
    } else {
      onChange(createExercise(kind));
    }
  };
  const handleConfirm = () => {
    if (askedKind) {
      setAskedKind(undefined);
      onChange(createExercise(askedKind));
    }
  };
  const handleKeep = () => setAskedKind(undefined);

  return (
    <>
      <SelectField
        label={locales.KIND}
        name={path}
        errorMessage={errorOf(path)}
        value={value?.kind ?? ''}
        onChange={handleKindChange}
      >
        {!value && <option value="">{locales.CHOOSE_KIND}</option>}
        {kinds.map((kind) => (
          <option key={kind} value={kind}>
            {locales.describeKind(
              EXERCISE_KIND_MAPPER[kind],
              TASK_MAPPER[kind],
            )}
          </option>
        ))}
      </SelectField>
      {value && (
        <KindFields
          path={path}
          value={value}
          onChange={onChange}
          errorOf={errorOf}
          earlierActivities={earlierActivities}
        />
      )}
      {askedKind && (
        <ConfirmDialog
          title={locales.question(EXERCISE_KIND_MAPPER[askedKind])}
          confirmLabel={locales.CHANGE}
          closeLabel={locales.KEEP}
          onConfirm={handleConfirm}
          onClose={handleKeep}
        >
          {locales.LOSS}
        </ConfirmDialog>
      )}
    </>
  );
}
