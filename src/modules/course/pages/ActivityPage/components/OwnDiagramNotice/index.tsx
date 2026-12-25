import { generatePath } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { OwnDiagramNoticeProps } from './types';

/** Why there is nothing to review yet, and the way there. */
export default function OwnDiagramNotice({
  lessonId,
  activityId,
}: OwnDiagramNoticeProps) {
  return (
    <div className={styles.notice}>
      <p>{locales.OWN_DIAGRAM_FIRST}</p>
      <ButtonLink
        variant="soft"
        to={generatePath(SitePath.Activity, { lessonId, activityId })}
      >
        {locales.GO_TO_OWN_DIAGRAM}
      </ButtonLink>
    </div>
  );
}
