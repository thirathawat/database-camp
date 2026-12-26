import ButtonLink from 'common/components/ButtonLink';
import { GO_TO_COURSE } from 'modules/course/locales';
import * as locales from 'modules/root/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';

/** Takes the place of a page of admins for a learner. */
export default function AdminsOnlyPage() {
  return (
    <div className={styles.page}>
      <h1>{locales.ADMINS_ONLY}</h1>
      <p>{locales.RELOAD_AS_ADMIN}</p>
      <ButtonLink variant="soft" to={SitePath.Course}>
        {GO_TO_COURSE}
      </ButtonLink>
    </div>
  );
}
