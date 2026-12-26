import { useId } from 'react';
import Button from 'common/components/Button';
import FieldError from 'common/components/FieldError';
import Panel from 'common/components/Panel';
import * as locales from 'modules/admin/components/PartList/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import styles from './styles.module.css';
import type { PartItemProps } from './types';

/** One part of a list with a button that removes it. */
export default function PartItem({
  id,
  name,
  isCompact,
  errorMessage,
  children,
  index,
  onRemove,
}: PartItemProps) {
  const errorId = useId();

  const handleRemove = () => onRemove(index);

  const content = (
    <>
      {children}
      <Button
        variant="soft"
        aria-label={isCompact ? locales.remove(name) : undefined}
        onClick={handleRemove}
      >
        {isCompact ? locales.REMOVE : locales.remove(name)}
      </Button>
    </>
  );

  return isCompact ? (
    <div className={styles.line} role="group" id={id} aria-label={name}>
      {content}
    </div>
  ) : (
    <Panel
      className={formStyles.form}
      variant="part"
      role="group"
      id={id}
      aria-label={name}
      aria-describedby={errorMessage && errorId}
    >
      {errorMessage && <FieldError id={errorId}>{errorMessage}</FieldError>}
      {content}
    </Panel>
  );
}
