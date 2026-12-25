import ButtonLink from 'common/components/ButtonLink';
import * as locales from 'modules/course/locales';
import focusUnlessMovedOn from 'modules/course/utils/focusUnlessMovedOn';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { NotFoundNoticeProps } from './types';

const focusTitle = (title: HTMLHeadingElement | null) =>
  focusUnlessMovedOn({ target: title });

/** The page of a lesson or activity that is not there. */
export default function NotFoundNotice({
  title,
  note,
  shouldFocusTitle,
}: NotFoundNoticeProps) {
  return (
    <div className={styles.notice}>
      <h1 ref={shouldFocusTitle ? focusTitle : undefined} tabIndex={-1}>
        {title}
      </h1>
      {note && <p>{note}</p>}
      <ButtonLink variant="soft" to={SitePath.Course}>
        {locales.GO_TO_COURSE}
      </ButtonLink>
    </div>
  );
}
