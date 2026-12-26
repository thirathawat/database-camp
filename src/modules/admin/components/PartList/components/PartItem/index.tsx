import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import * as locales from 'modules/admin/components/PartList/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import type { PartItemProps } from './types';

/** One part of a list with a button that removes it. */
export default function PartItem({
  id,
  name,
  children,
  index,
  onRemove,
}: PartItemProps) {
  const handleRemove = () => onRemove(index);

  return (
    <Panel
      className={formStyles.form}
      variant="part"
      role="group"
      id={id}
      aria-label={name}
    >
      {children}
      <Button
        variant="soft"
        aria-label={locales.remove(name)}
        onClick={handleRemove}
      >
        {locales.REMOVE}
      </Button>
    </Panel>
  );
}
