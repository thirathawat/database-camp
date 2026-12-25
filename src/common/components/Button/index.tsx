import type { MouseEvent } from 'react';
import styles from 'common/styles/button.module.css';
import type { ButtonProps } from './types';

export default function Button({
  children,
  className = '',
  variant = 'main',
  type = 'button',
  workingLabel,
  onClick,
  ...props
}: ButtonProps) {
  const isWorking = workingLabel !== undefined;

  // NOTE: A disabled button would drop the focus, which has to stay here.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isWorking) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      className={`${styles.button} ${styles[variant]} ${className}`}
      type={type}
      {...props}
      aria-disabled={isWorking || undefined}
      onClick={handleClick}
    >
      {isWorking ? workingLabel : children}
    </button>
  );
}
