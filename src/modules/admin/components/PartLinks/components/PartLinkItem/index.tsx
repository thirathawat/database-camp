import { ArrowDown, ArrowUp } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import Button from 'common/components/Button';
import * as locales from 'modules/admin/components/PartLinks/locales';
import type { PartLink } from 'modules/admin/components/PartLinks/types';
import useFocusAfterRender from 'modules/exercise/hooks/useFocusAfterRender';
import styles from './styles.module.css';
import type { PartLinkItemProps } from './types';

/** One part with the buttons that move it. */
export default function PartLinkItem<Part extends PartLink>({
  part,
  index,
  isLast,
  name,
  onMove,
}: PartLinkItemProps<Part>) {
  const upId = useId();
  const downId = useId();
  const focusAfterRender = useFocusAfterRender();

  // The first and the last part have only one of the two buttons.
  const handleUp = () => {
    focusAfterRender([upId, downId]);
    onMove(part, index, index - 1);
  };
  const handleDown = () => {
    focusAfterRender([downId, upId]);
    onMove(part, index, index + 1);
  };

  return (
    <li className={styles.part}>
      <Link className={styles.link} to={part.to}>
        <span className={styles.title}>
          {index + 1}. {part.title}
        </span>{' '}
        <span className={styles.detail}>{part.detail}</span>
      </Link>
      <span className={styles.moves}>
        {index > 0 && (
          <Button
            id={upId}
            variant="soft"
            aria-label={locales.moveUp(name)}
            onClick={handleUp}
          >
            <ArrowUp size={18} aria-hidden="true" />
            {locales.UP}
          </Button>
        )}
        {!isLast && (
          <Button
            id={downId}
            variant="soft"
            aria-label={locales.moveDown(name)}
            onClick={handleDown}
          >
            <ArrowDown size={18} aria-hidden="true" />
            {locales.DOWN}
          </Button>
        )}
      </span>
    </li>
  );
}
