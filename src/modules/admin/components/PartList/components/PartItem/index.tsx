import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import * as locales from 'modules/admin/components/PartList/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import styles from './styles.module.css';
import type { PartItemProps } from './types';

/** One part of a list with a button that removes it. */
export default function PartItem({
  id,
  name,
  isCompact,
  children,
  index,
  onRemove,
}: PartItemProps) {
  const handleRemove = () => onRemove(index);

  const content = (
    <>
      {children}
      <Button
        variant="soft"
        aria-label={isCompact ? locales.remove(name) : undefined}
        onClick={handleRemove}
      >
        {isCompact ? locales.REMOVE : locales.remove(name)}
      </Button>
    </>
  );

  return isCompact ? (
    <div className={styles.line} role="group" id={id} aria-label={name}>
      {content}
    </div>
  ) : (
    <Panel
      className={formStyles.form}
      variant="part"
      role="group"
      id={id}
      aria-label={name}
    >
      {content}
    </Panel>
  );
}
