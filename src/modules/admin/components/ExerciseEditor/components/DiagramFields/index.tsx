import CheckboxField from 'modules/admin/components/CheckboxField';
import DiagramEditor from 'modules/admin/components/DiagramEditor';
import type { AuthoredDiagrams } from 'modules/admin/components/DiagramEditor/types';
import DecoyList from 'modules/admin/components/ExerciseEditor/components/DecoyList';
import * as adminLocales from 'modules/admin/locales';
import toPictureDiagram from 'modules/admin/utils/toPictureDiagram';
import DiagramPicture from 'modules/exercise/components/DiagramPicture';
import * as locales from './locales';
import type { DiagramFieldsProps } from './types';

/** The diagram that is right, and what of it learners have to find. */
export default function DiagramFields({
  path,
  value,
  onChange,
  errorOf,
}: DiagramFieldsProps) {
  const handleDiagramsChange = (diagrams: AuthoredDiagrams) => {
    onChange({ ...value, ...diagrams });
  };
  const handleGapsChange = (showsGaps: boolean) => {
    onChange({ ...value, showsGaps });
  };
  const handleDecoyTablesChange = (decoyTables: string[]) => {
    onChange({ ...value, decoyTables });
  };
  const handleDecoyColumnsChange = (decoyColumns: string[]) => {
    onChange({ ...value, decoyColumns });
  };

  return (
    <>
      <DiagramEditor
        path={`${path}.solution`}
        solution={value.solution}
        given={value.given}
        onChange={handleDiagramsChange}
        errorOf={errorOf}
      />
      <DiagramPicture diagram={toPictureDiagram(value.solution)} />
      <CheckboxField
        checked={value.showsGaps}
        rule={locales.GAPS_RULE}
        onChange={handleGapsChange}
      >
        {adminLocales.SHOWS_GAPS}
      </CheckboxField>
      <DecoyList
        path={`${path}.decoyTables`}
        title={locales.DECOY_TABLES}
        nameOf={adminLocales.decoyTableAt}
        addLabel={locales.ADD_DECOY_TABLE}
        decoys={value.decoyTables}
        onChange={handleDecoyTablesChange}
        errorOf={errorOf}
      />
      <DecoyList
        path={`${path}.decoyColumns`}
        title={locales.DECOY_COLUMNS}
        nameOf={adminLocales.decoyColumnAt}
        addLabel={locales.ADD_DECOY_COLUMN}
        decoys={value.decoyColumns}
        onChange={handleDecoyColumnsChange}
        errorOf={errorOf}
      />
    </>
  );
}
