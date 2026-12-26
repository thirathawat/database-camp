import type { AuthoredDiagram, ErrorOf } from 'modules/admin/types';

export type AuthoredTable = AuthoredDiagram['tables'][number];
export type AuthoredColumn = AuthoredTable['columns'][number];
export type AuthoredRelationship = AuthoredDiagram['relationships'][number];

/** A diagram and the part of it that learners see from the start. */
export interface AuthoredDiagrams {
  solution: AuthoredDiagram;
  given: AuthoredDiagram;
}

export type ColumnDraft = AuthoredColumn & {
  id: string;
  /** What learners see of it. Absent while they have to find it. */
  given?: AuthoredColumn;
};

export type TableDraft = Omit<AuthoredTable, 'columns'> & {
  id: string;
  name: string;
  columns: ColumnDraft[];
  /** As for a column. Which columns are given is up to those. */
  given?: AuthoredTable;
};

/** A relationship whose `from` and `to` are IDs of tables. */
export type RelationshipDraft = AuthoredRelationship & {
  id: string;
  given?: AuthoredRelationship;
};

/**
 * A diagram while it is written. Its parts keep their identity when a name is
 * empty or, halfway through typing, the same as another one.
 */
export interface DiagramDraft {
  tables: TableDraft[];
  relationships: RelationshipDraft[];
}

export interface DiagramEditorProps {
  /** The path of the diagram within the document. */
  path: string;
  solution: AuthoredDiagram;
  /** Without it, no part can be given. */
  given?: AuthoredDiagram;
  onChange: (diagrams: AuthoredDiagrams) => void;
  errorOf: ErrorOf;
}
