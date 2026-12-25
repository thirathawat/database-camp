import { Plus } from 'lucide-react';
import Button from 'common/components/Button';
import DependencyItem from 'modules/exercise/components/DependencyItem';
import useFocusAfterRender from 'modules/exercise/hooks/useFocusAfterRender';
import { CONTROL_KEY } from 'modules/exercise/keys';
import changeDependencies from 'modules/exercise/utils/changeDependencies';
import type { DependencyChange } from 'modules/exercise/utils/changeDependencies/types';
import getColumnChoices from 'modules/exercise/utils/getColumnChoices';
import getControlId from 'modules/exercise/utils/getControlId';
import getDependencyFocus from 'modules/exercise/utils/getDependencyFocus';
import { ADD_DEPENDENCY } from './locales';
import styles from './styles.module.css';
import type { DependenciesFieldProps } from './types';

export default function DependenciesField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: DependenciesFieldProps) {
  const { dependencies } = answer;
  const focusAfterRender = useFocusAfterRender();
  const canAddParts = !exercise.showsGaps;
  const options = getColumnChoices(exercise);

  const handleChange = (change: DependencyChange) => {
    const controls = getDependencyFocus({ dependencies, change });
    focusAfterRender(controls.map((control) => getControlId({ id, control })));
    onAnswerChange({
      ...answer,
      dependencies: changeDependencies({ dependencies, change }),
    });
  };
  const handleAddClick = () => handleChange({ type: 'addDependency' });

  return (
    <div className={styles.dependencies}>
      {dependencies.map((dependency, index) => (
        <DependencyItem
          key={CONTROL_KEY.dependency(index)}
          id={id}
          index={index}
          dependency={dependency}
          given={exercise.dependencies[index]}
          options={options}
          canAddParts={canAddParts}
          onChange={handleChange}
        />
      ))}
      {canAddParts && (
        <Button
          id={getControlId({ id, control: CONTROL_KEY.addDependency })}
          variant="soft"
          onClick={handleAddClick}
        >
          <Plus size={20} aria-hidden="true" />
          {ADD_DEPENDENCY}
        </Button>
      )}
    </div>
  );
}
