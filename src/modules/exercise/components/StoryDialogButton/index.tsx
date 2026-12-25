import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import Button from 'common/components/Button';
import Dialog from 'common/components/Dialog';
import Markdown from 'common/components/Markdown';
import { STORY } from 'modules/exercise/locales';
import { SHOW_STORY } from './locales';
import styles from './styles.module.css';
import type { StoryDialogButtonProps } from './types';

/** Opens the story again on a narrow screen, where it is out of reach. */
export default function StoryDialogButton({ story }: StoryDialogButtonProps) {
  const [isOpen, setOpen] = useState(false);
  const handleOpenClick = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <>
      <Button className={styles.open} variant="soft" onClick={handleOpenClick}>
        <BookOpen aria-hidden="true" />
        {SHOW_STORY}
      </Button>
      {isOpen && (
        <Dialog title={STORY} onClose={handleClose}>
          <Markdown>{story}</Markdown>
        </Dialog>
      )}
    </>
  );
}
