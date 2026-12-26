import type { AuthoredDiagram } from 'modules/admin/types';
import { Cardinality } from 'modules/api/constants';
import type { Diagram } from 'modules/api/types';

/**
 * Leaves out what a draft may hold and a picture cannot show.
 *
 * @example
 * ```tsx
 * <DiagramPicture diagram={toPictureDiagram(solution)} />
 * ```
 */
export default function toPictureDiagram({
  tables,
  relationships,
}: AuthoredDiagram): Diagram {
  return {
    tables,
    relationships: relationships.map((relationship) => ({
      ...relationship,
      cardinality:
        Object.values(Cardinality).find(
          (cardinality) => cardinality === relationship.cardinality,
        ) ?? '',
    })),
  };
}
