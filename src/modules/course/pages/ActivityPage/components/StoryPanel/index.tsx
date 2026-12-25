import { useId } from 'react';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import { STORY } from 'modules/exercise/locales';
import styles from './styles.module.css';
import type { StoryPanelProps } from './types';

/** The story of an activity, which stays in view beside a wide exercise. */
export default function StoryPanel({ story }: StoryPanelProps) {
  const titleId = useId();

  // NOTE: It takes the focus so that a long story scrolls with the keyboard.
  return (
    <Panel
      className={styles.story}
      variant="story"
      aria-labelledby={titleId}
      tabIndex={0}
    >
      <h2 id={titleId}>{STORY}</h2>
      <Markdown>{story}</Markdown>
    </Panel>
  );
}
