import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import CheckboxField from 'modules/admin/components/CheckboxField';
import ColumnFields from 'modules/admin/components/DiagramEditor/components/ColumnFields';
import type { ColumnDraft } from 'modules/admin/components/DiagramEditor/types';
import createColumnDraft from 'modules/admin/components/DiagramEditor/utils/createColumnDraft';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import * as locales from './locales';
import type { TableFieldsProps } from './types';

/** A table and its columns. */
export default function TableFields({
  part,
  path,
  name,
  canGive,
  onChange,
  errorOf,
}: TableFieldsProps) {
  const listPath = `${path}.columns`;

  const handleNameChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...part, name: target.value });
  };
  const handleGivenChange = (isGiven: boolean) => {
    onChange({
      ...part,
      given: isGiven ? { name: part.name, columns: [] } : undefined,
    });
  };
  const handleColumnsChange = (columns: ColumnDraft[]) => {
    onChange({ ...part, columns });
  };

  return (
    <>
      <div>
        <TextField
          label={locales.nameField(name)}
          name={`${path}.name`}
          errorMessage={errorOf(`${path}.name`)}
          value={part.name}
          onChange={handleNameChange}
        />
        {canGive && (
          <CheckboxField
            checked={part.given !== undefined}
            onChange={handleGivenChange}
          >
            {locales.GIVEN}
          </CheckboxField>
        )}
      </div>
      <PartList
        path={listPath}
        parts={part.columns}
        onChange={handleColumnsChange}
        nameOf={adminLocales.columnAt}
        addLabel={locales.addColumn(name)}
        isCompact
        create={createColumnDraft}
        errorMessage={errorOf(listPath)}
      >
        {(props) => (
          <ColumnFields
            {...props}
            canGive={part.given !== undefined}
            errorOf={errorOf}
          />
        )}
      </PartList>
    </>
  );
}
