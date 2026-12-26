import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import TextList from 'modules/admin/components/TextList';
import * as adminLocales from 'modules/admin/locales';
import * as locales from './locales';
import type { GroupFieldsProps } from './types';

/** A group and the items that belong to it. */
export default function GroupFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: GroupFieldsProps) {
  const handleNameChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...part, name: target.value });
  };
  const handleItemsChange = (items: string[]) => onChange({ ...part, items });

  return (
    <>
      <TextField
        label={locales.nameField(name)}
        name={`${path}.name`}
        errorMessage={errorOf(`${path}.name`)}
        value={part.name}
        onChange={handleNameChange}
      />
      <TextList
        path={`${path}.items`}
        texts={part.items}
        onChange={handleItemsChange}
        nameOf={adminLocales.itemAt}
        addLabel={locales.addItem(name)}
        errorOf={errorOf}
      />
    </>
  );
}
