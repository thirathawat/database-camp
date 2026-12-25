import type { ChangeEvent } from 'react';
import Choice from 'common/components/Choice';
import { CONTROL_KEY } from 'modules/exercise/keys';
import getControlId from 'modules/exercise/utils/getControlId';
import { CHOOSE_ONE, CHOOSE_SEVERAL } from './locales';
import styles from './styles.module.css';
import type { OptionsFieldProps } from './types';

export default function OptionsField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: OptionsFieldProps) {
  const { options, choosesSeveral } = exercise;
  const { optionIds } = answer;
  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    if (!choosesSeveral) {
      onAnswerChange({ ...answer, optionIds: [target.value] });
      return;
    }
    const others = optionIds.filter((chosen) => chosen !== target.value);
    onAnswerChange({
      ...answer,
      optionIds: target.checked ? [...others, target.value] : others,
    });
  };

  return (
    <fieldset className={styles.options}>
      <legend className={styles.legend}>
        {choosesSeveral ? CHOOSE_SEVERAL : CHOOSE_ONE}
      </legend>
      {options.map((option, index) => (
        <Choice
          key={option.id}
          id={getControlId({ id, control: CONTROL_KEY.option(index) })}
          type={choosesSeveral ? 'checkbox' : 'radio'}
          name={getControlId({ id, control: 'option' })}
          value={option.id}
          checked={optionIds.includes(option.id)}
          onChange={handleChange}
        >
          {option.text}
        </Choice>
      ))}
    </fieldset>
  );
}
