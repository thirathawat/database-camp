import * as accountLocales from 'modules/account/locales';
import { JOINED_DATE_FORMAT } from './constants';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ProfileSummaryProps } from './types';

export default function ProfileSummary({
  name,
  points,
  rank,
  joinedAt,
}: ProfileSummaryProps) {
  return (
    <header className={styles.summary}>
      <h1>{name}</h1>
      <p className={styles.standing}>
        <span className={styles.fact}>{accountLocales.points(points)}</span>
        {rank !== undefined && (
          <span className={styles.fact}>{locales.rank(rank)}</span>
        )}
      </p>
      {rank === undefined && <p>{locales.NO_RANK}</p>}
      <p>{locales.joinedOn(JOINED_DATE_FORMAT.format(new Date(joinedAt)))}</p>
    </header>
  );
}
