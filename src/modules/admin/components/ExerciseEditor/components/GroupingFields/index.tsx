import GroupFields from 'modules/admin/components/ExerciseEditor/components/GroupFields';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import * as locales from './locales';
import type { GroupingFieldsProps } from './types';

const createGroup = () => createExercisePart(ExerciseKind.Grouping);

/** Groups and the items that belong to each. */
export default function GroupingFields({
  path,
  value,
  onChange,
  errorOf,
}: GroupingFieldsProps) {
  const listPath = `${path}.groups`;

  const handleGroupsChange = (groups: typeof value.groups) => {
    onChange({ ...value, groups });
  };

  return (
    <PartList
      path={listPath}
      parts={value.groups}
      onChange={handleGroupsChange}
      nameOf={adminLocales.groupAt}
      addLabel={locales.ADD}
      create={createGroup}
      errorMessage={errorOf(listPath)}
    >
      {(props) => <GroupFields {...props} errorOf={errorOf} />}
    </PartList>
  );
}
