import Character from 'common/components/Character';
import styles from './styles.module.css';
import type { NextStepSceneProps } from './types';

/** A tent and hills behind the character, which the words beside it explain. */
export default function NextStepScene({ className = '' }: NextStepSceneProps) {
  return (
    <div className={`${styles.scene} ${className}`} aria-hidden="true">
      <div className={styles.frame}>
        <svg className={styles.landscape} viewBox="0 0 640 380">
          <circle className={styles.sun} cx="500" cy="92" r="44" />
          <path
            className={styles.farHill}
            d="M0 380C90 210 190 220 290 262S500 200 640 232V380H0z"
          />
          <path
            className={styles.nearHill}
            d="M0 380C110 280 300 296 400 312S560 296 640 300V380H0z"
          />
          <path
            className={styles.tent}
            d="M92 330 190 178q10-14 20 0l98 152z"
          />
          <path className={styles.tentSide} d="M200 172 308 330H252z" />
          <path className={styles.door} d="M200 214 164 330h72z" />
          <path className={styles.pole} d="M200 172V146" />
          <path className={styles.flag} d="M202 146q22-8 34 6-16 10-34 6z" />
        </svg>
        <Character mood="smile" className={styles.character} />
      </div>
    </div>
  );
}
