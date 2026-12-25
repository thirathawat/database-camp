import { CARDINALITY_LABEL_MAPPER } from 'modules/exercise/mappers';
import styles from './styles.module.css';
import type { ReviewedRelationshipProps } from './types';

export default function ReviewedRelationship({
  relationship: { from, to, cardinality },
}: ReviewedRelationshipProps) {
  return (
    <li className={styles.relationship}>
      <span>{from}</span>
      {cardinality !== '' && (
        <span className={styles.cardinality}>
          {CARDINALITY_LABEL_MAPPER[cardinality]}
        </span>
      )}
      <span>{to}</span>
    </li>
  );
}
