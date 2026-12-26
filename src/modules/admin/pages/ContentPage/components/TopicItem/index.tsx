import { generatePath } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import Panel from 'common/components/Panel';
import * as locales from 'modules/admin/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { TopicItemProps } from './types';

export default function TopicItem({ topic }: TopicItemProps) {
  const { title, summary } = topic.content;

  return (
    <li>
      <Panel className={styles.topic}>
        <h2>{title}</h2>
        {summary !== '' && <p className={styles.summary}>{summary}</p>}
        <ButtonLink
          className={styles.edit}
          variant="soft"
          to={generatePath(SitePath.Topic, { topicId: topic.id })}
          aria-label={locales.editTopic(title)}
        >
          {locales.EDIT_TOPIC}
        </ButtonLink>
      </Panel>
    </li>
  );
}
