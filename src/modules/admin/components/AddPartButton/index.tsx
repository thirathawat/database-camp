import { useId } from 'react';
import Button from 'common/components/Button';
import FieldError from 'common/components/FieldError';
import styles from './styles.module.css';
import type { AddPartButtonProps } from './types';

/** The end of a list of parts, where its problems are told. */
export default function AddPartButton({
  path,
  errorMessage,
  children,
  onClick,
}: AddPartButtonProps) {
  const errorId = useId();

  return (
    <div className={styles.add}>
      {errorMessage && <FieldError id={errorId}>{errorMessage}</FieldError>}
      <Button
        id={path}
        variant="soft"
        aria-describedby={errorMessage ? errorId : undefined}
        onClick={onClick}
      >
        {children}
      </Button>
    </div>
  );
}
