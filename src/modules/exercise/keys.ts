/**
 * Names the parts of an exercise. A name is the control to move to, or the
 * element around it, and the end of that element's id.
 */
export const CONTROL_KEY = {
  whole: '',
  option: (option: number) => `option-${option}`,
  item: (item: number) => `item-${item}`,
  blank: (blank: number) => `blank-${blank}`,
  flaw: (flaw: number) => `flaw-${flaw}`,
  dependency: (dependency: number) => `dependency-${dependency}`,
  determinant: ({
    dependency,
    determinant,
  }: {
    dependency: number;
    determinant: number;
  }) => `dependency-${dependency}-determinant-${determinant}`,
  dependent: (dependency: number) => `dependency-${dependency}-dependent`,
  addDeterminant: (dependency: number) =>
    `dependency-${dependency}-add-determinant`,
  addDependency: 'add-dependency',
  table: (table: number) => `table-${table}`,
  tableName: (table: number) => `table-${table}-name`,
  column: ({ table, column }: { table: number; column: number }) =>
    `table-${table}-column-${column}`,
  addColumn: (table: number) => `table-${table}-add-column`,
  addTable: 'add-table',
  relationship: (relationship: number) => `relationship-${relationship}`,
  relationshipField: ({
    relationship,
    field,
  }: {
    relationship: number;
    field: 'from' | 'cardinality' | 'to';
  }) => `relationship-${relationship}-${field}`,
  addRelationship: 'add-relationship',
};
