import AddPartButton from 'modules/admin/components/AddPartButton';
import formStyles from 'modules/admin/styles/form.module.css';
import useFocusAfterRender from 'modules/exercise/hooks/useFocusAfterRender';
import PartItem from './components/PartItem';
import type { PartListProps } from './types';

/** Parts that an admin adds, fills in and removes. */
export default function PartList<Part>({
  path,
  parts,
  onChange,
  nameOf,
  addLabel,
  isCompact = false,
  create,
  errorMessage,
  partErrorOf,
  children,
}: PartListProps<Part>) {
  const focusAfterRender = useFocusAfterRender();
  const toPartPath = (index: number) => `${path}[${index}]`;

  const handleAdd = () => {
    focusAfterRender([toPartPath(parts.length)]);
    onChange([...parts, create()]);
  };
  const handleRemove = (index: number) => {
    focusAfterRender([toPartPath(index - 1), toPartPath(0), path]);
    onChange(parts.toSpliced(index, 1));
  };

  return (
    <div className={formStyles.form}>
      {parts.map((part, index) => (
        <PartItem
          key={getId(part) ?? index}
          id={toPartPath(index)}
          name={nameOf(index + 1)}
          isCompact={isCompact}
          errorMessage={partErrorOf?.(toPartPath(index))}
          index={index}
          onRemove={handleRemove}
        >
          {children({
            part,
            path: toPartPath(index),
            name: nameOf(index + 1),
            onChange: (next) => onChange(parts.with(index, next)),
          })}
        </PartItem>
      ))}
      <AddPartButton
        path={path}
        errorMessage={errorMessage}
        onClick={handleAdd}
      >
        {addLabel}
      </AddPartButton>
    </div>
  );
}

function getId(part: unknown): string | undefined {
  return (part as { id?: string }).id;
}
