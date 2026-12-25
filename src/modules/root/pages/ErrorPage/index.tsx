import { useLocation } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import * as locales from 'modules/root/locales';
import styles from './styles.module.css';

/** Takes the place of a page that threw while rendering. */
export default function ErrorPage() {
  const { pathname, search } = useLocation();

  return (
    <div className={styles.page}>
      <h1>{locales.PAGE_BROKE}</h1>
      {/* NOTE: With a hash, the browser would only scroll and load nothing. */}
      <ButtonLink variant="soft" to={{ pathname, search }} reloadDocument>
        {locales.RELOAD_PAGE}
      </ButtonLink>
    </div>
  );
}
