import { useId, useState, type ChangeEvent } from 'react';
import Button from 'common/components/Button';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import TextArea from 'common/components/TextArea';
import * as locales from './locales';
import styles from './styles.module.css';
import type { MarkdownFieldProps } from './types';

/** A text in Markdown, with a look at what it becomes. */
export default function MarkdownField({
  label,
  value,
  isOptional = false,
  onChange,
  ...props
}: MarkdownFieldProps) {
  const [isPreviewShown, setPreviewShown] = useState(false);
  const previewNameId = useId();

  const handleChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(target.value);
  };
  const handleToggle = () => setPreviewShown((isShown) => !isShown);

  return (
    <div className={styles.field}>
      <TextArea
        {...props}
        label={isOptional ? locales.optional(label) : label}
        value={value}
        onChange={handleChange}
      />
      <Button
        variant="soft"
        aria-expanded={isPreviewShown}
        onClick={handleToggle}
      >
        {isPreviewShown ? locales.hide(label) : locales.show(label)}
      </Button>
      {isPreviewShown && (
        <Panel
          className={styles.preview}
          variant="part"
          aria-labelledby={previewNameId}
        >
          <p className={styles.name} id={previewNameId}>
            {locales.PREVIEW}
          </p>
          <Markdown>{value}</Markdown>
        </Panel>
      )}
    </div>
  );
}
