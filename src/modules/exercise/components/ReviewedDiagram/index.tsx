import DiagramPicture from 'modules/exercise/components/DiagramPicture';
import { RELATIONSHIPS } from 'modules/exercise/locales';
import ReviewedRelationship from './components/ReviewedRelationship';
import ReviewedTable from './components/ReviewedTable';
import { REVIEW_THIS } from './locales';
import styles from './styles.module.css';
import type { ReviewedDiagramProps } from './types';

/** The diagram under review, with nothing to change. */
export default function ReviewedDiagram({ diagram }: ReviewedDiagramProps) {
  return (
    <div className={styles.diagram}>
      <h3>{REVIEW_THIS}</h3>
      <div className={styles.tables}>
        {diagram.tables.map((table) => (
          <ReviewedTable key={table.name} table={table} />
        ))}
      </div>
      {diagram.relationships.length > 0 && (
        <>
          <h3>{RELATIONSHIPS}</h3>
          <ul className={styles.list}>
            {diagram.relationships.map((relationship) => (
              <ReviewedRelationship
                key={`${relationship.from} ${relationship.to}`}
                relationship={relationship}
              />
            ))}
          </ul>
        </>
      )}
      <DiagramPicture diagram={diagram} />
    </div>
  );
}
