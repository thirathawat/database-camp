/** A relationship between two tables, by their places. */
export interface DiagramLink {
  from: number;
  to: number;
  /** For the two ends; empty without a cardinality. */
  isMany: boolean[];
}
