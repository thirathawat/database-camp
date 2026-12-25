import { useId } from 'react';
import NextStepButton from 'modules/course/components/NextStepButton';
import { nextStepTitle } from 'modules/course/locales';
import styles from './styles.module.css';
import type { NextStepLinkProps } from './types';

/** The orange button, below the name of what it leads to. */
export default function NextStepLink({
  label,
  path,
  title,
}: NextStepLinkProps) {
  const titleId = useId();

  return (
    <div className={styles.next}>
      {title && (
        <p className={styles.title} id={titleId}>
          {nextStepTitle(title)}
        </p>
      )}
      <NextStepButton to={path} aria-describedby={title ? titleId : undefined}>
        {label}
      </NextStepButton>
    </div>
  );
}
