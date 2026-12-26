import { useState } from 'react';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import PartLinkItem from './components/PartLinkItem';
import * as locales from './locales';
import styles from './styles.module.css';
import type { PartLink, PartLinksProps } from './types';

/** Parts in their order, each edited on a page of its own. */
export default function PartLinks<Part extends PartLink>({
  parts,
  nameOf,
  onReorder,
}: PartLinksProps<Part>) {
  const [message, setMessage] = useState('');

  const handleMove = (part: Part, from: number, to: number) => {
    setMessage(locales.moved(part.title, to + 1));
    onReorder(parts.toSpliced(from, 1).toSpliced(to, 0, part));
  };

  return (
    <>
      <ol className={styles.parts}>
        {parts.map((part, index) => (
          <PartLinkItem
            key={part.id}
            part={part}
            index={index}
            isLast={index === parts.length - 1}
            name={nameOf(index + 1)}
            onMove={handleMove}
          />
        ))}
      </ol>
      <p className={hiddenStyles.visuallyHidden} role="status">
        {message}
      </p>
    </>
  );
}
