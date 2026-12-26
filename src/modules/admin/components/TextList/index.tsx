import PartList from 'modules/admin/components/PartList';
import TextItem from './components/TextItem';
import type { TextListProps } from './types';

const createText = () => '';

/** Texts that an admin adds, writes and removes. */
export default function TextList({
  path,
  texts,
  onChange,
  nameOf,
  addLabel,
  errorOf,
}: TextListProps) {
  return (
    <PartList
      path={path}
      parts={texts}
      onChange={onChange}
      nameOf={nameOf}
      addLabel={addLabel}
      isCompact
      create={createText}
      errorMessage={errorOf(path)}
    >
      {(props) => <TextItem {...props} errorMessage={errorOf(props.path)} />}
    </PartList>
  );
}
