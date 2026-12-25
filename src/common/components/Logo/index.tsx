import DiskStack from 'common/components/DiskStack';
import { SITE_NAME } from 'common/locales';
import { NAME_PATHS, NAME_VIEW_BOX } from './constants';
import styles from './styles.module.css';
import type { LogoProps } from './types';

export default function Logo({ className = '' }: LogoProps) {
  return (
    <span
      className={`${styles.logo} ${className}`}
      role="img"
      aria-label={SITE_NAME}
    >
      <DiskStack className={styles.disks} filledCount={3} />
      <svg className={styles.name} viewBox={NAME_VIEW_BOX} aria-hidden="true">
        {NAME_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    </span>
  );
}
