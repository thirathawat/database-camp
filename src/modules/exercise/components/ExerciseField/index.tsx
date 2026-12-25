import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import KindField from 'modules/exercise/components/KindField';
import { ANSWER } from './locales';
import styles from './styles.module.css';
import type { ExerciseFieldProps } from './types';

/**
 * The controls with which a learner answers an exercise of any kind. It is
 * controlled: the answer stays with the caller.
 */
export default function ExerciseField({
  disabled,
  className = '',
  ...props
}: ExerciseFieldProps) {
  return (
    <fieldset
      id={props.id}
      className={`${styles.field} ${className}`}
      disabled={disabled}
    >
      {/* The prompt above says what to do; screen readers still get a name. */}
      <legend className={hiddenStyles.visuallyHidden}>{ANSWER}</legend>
      <KindField {...props} />
    </fieldset>
  );
}
