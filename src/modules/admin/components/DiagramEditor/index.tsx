import { useState } from 'react';
import createId from 'common/utils/createId';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import isSameContent from 'modules/admin/utils/isSameContent';
import * as exerciseLocales from 'modules/exercise/locales';
import RelationshipFields from './components/RelationshipFields';
import TableFields from './components/TableFields';
import { NOTHING_GIVEN } from './constants';
import * as locales from './locales';
import type {
  DiagramDraft,
  DiagramEditorProps,
  RelationshipDraft,
  TableDraft,
} from './types';
import createColumnDraft from './utils/createColumnDraft';
import toDiagramDraft from './utils/toDiagramDraft';
import toDiagrams from './utils/toDiagrams';

const createTable = (): TableDraft => ({
  id: createId(),
  name: '',
  columns: [createColumnDraft()],
});
const createRelationship = (): RelationshipDraft => ({
  id: createId(),
  from: '',
  to: '',
  cardinality: '',
});

/** The fields of the tables of a diagram and their relationships. */
export default function DiagramEditor({
  path,
  solution,
  given,
  onChange,
  errorOf,
}: DiagramEditorProps) {
  const canGive = given !== undefined;
  const value = { solution, given: given ?? NOTHING_GIVEN };
  const [written, setWritten] = useState<DiagramDraft>();
  const isCurrent = written && isSameContent(toDiagrams(written, value), value);
  const draft = isCurrent ? written : toDiagramDraft(value);
  const tablesPath = `${path}.tables`;
  const relationshipsPath = `${path}.relationships`;

  const change = (next: DiagramDraft) => {
    setWritten(next);
    onChange(toDiagrams(next, value));
  };
  const handleTablesChange = (tables: TableDraft[]) => {
    change({ ...draft, tables });
  };
  const handleRelationshipsChange = (relationships: RelationshipDraft[]) => {
    change({ ...draft, relationships });
  };

  return (
    <>
      <p>{locales.KEYS_RULE}</p>
      <PartList
        path={tablesPath}
        parts={draft.tables}
        onChange={handleTablesChange}
        nameOf={adminLocales.tableAt}
        addLabel={locales.ADD_TABLE}
        create={createTable}
        errorMessage={errorOf(tablesPath)}
      >
        {(props) => (
          <TableFields {...props} canGive={canGive} errorOf={errorOf} />
        )}
      </PartList>
      <PartList
        path={relationshipsPath}
        parts={draft.relationships}
        onChange={handleRelationshipsChange}
        nameOf={exerciseLocales.RELATIONSHIP_LABEL}
        addLabel={locales.ADD_RELATIONSHIP}
        create={createRelationship}
        partErrorOf={errorOf}
      >
        {(props) => (
          <RelationshipFields
            {...props}
            tables={draft.tables}
            errorOf={errorOf}
          />
        )}
      </PartList>
    </>
  );
}
