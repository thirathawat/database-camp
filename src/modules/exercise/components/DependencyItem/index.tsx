import { ArrowRight } from 'lucide-react';
import Button from 'common/components/Button';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import DeterminantList from 'modules/exercise/components/DeterminantList';
import TextSelect from 'modules/exercise/components/TextSelect';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { DEPENDENCY_LABEL, DEPENDENT_LABEL } from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import givenStyles from 'modules/exercise/styles/given.module.css';
import { DETERMINES, REMOVE_DEPENDENCY, REMOVE_DEPENDENCY_AT } from './locales';
import styles from './styles.module.css';
import type { DependencyItemProps } from './types';

export default function DependencyItem(props: DependencyItemProps) {
  const { id, index, dependency, given, options, canAddParts, onChange } =
    props;
  const label = DEPENDENCY_LABEL(index + 1);
  const control = CONTROL_KEY.dependent(index);
  const handleDependentChange = (text: string) =>
    onChange({ type: 'changeDependent', dependency: index, text });
  const handleRemoveClick = () =>
    onChange({ type: 'removeDependency', dependency: index });

  return (
    <fieldset
      className={styles.dependency}
      id={getControlId({ id, control: CONTROL_KEY.dependency(index) })}
    >
      <legend className={styles.legend}>{label}</legend>
      <DeterminantList {...props} />
      <span className={styles.arrow}>
        <ArrowRight aria-hidden="true" />
        <span className={hiddenStyles.visuallyHidden}>{DETERMINES}</span>
      </span>
      {given?.dependent ? (
        <span className={givenStyles.given}>{dependency.dependent}</span>
      ) : (
        <TextSelect
          id={getControlId({ id, control })}
          aria-label={`${label}, ${DEPENDENT_LABEL}`}
          value={dependency.dependent}
          options={toTextOptions(options)}
          onValueChange={handleDependentChange}
        />
      )}
      {canAddParts && !given && (
        <Button
          className={styles.remove}
          variant="soft"
          aria-label={REMOVE_DEPENDENCY_AT(index + 1)}
          onClick={handleRemoveClick}
        >
          {REMOVE_DEPENDENCY}
        </Button>
      )}
    </fieldset>
  );
}
