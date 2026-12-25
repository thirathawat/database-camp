import ButtonLink from 'common/components/ButtonLink';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import { GO_TO_COURSE } from 'modules/course/locales';
import * as locales from 'modules/root/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';

export default function NotFoundPage() {
  const isSignedIn = useSessionContext().status === SessionStatus.SignedIn;

  return (
    <div className={styles.page}>
      <h1>{locales.PAGE_NOT_FOUND}</h1>
      <p>{locales.NO_PAGE_AT_ADDRESS}</p>
      <ButtonLink
        variant="soft"
        to={isSignedIn ? SitePath.Course : SitePath.Welcome}
      >
        {isSignedIn ? GO_TO_COURSE : locales.GO_TO_FIRST_PAGE}
      </ButtonLink>
    </div>
  );
}
