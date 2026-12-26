import WayToSignIn from 'modules/account/pages/ResetPasswordPage/components/WayToSignIn';
import takeLostFocus from 'modules/account/pages/ResetPasswordPage/utils/takeLostFocus';
import * as locales from './locales';
import styles from './styles.module.css';

/** What takes the place of the form for a reset link that no longer works. */
export default function InvalidResetLinkNotice() {
  return (
    <>
      <div
        className={styles.report}
        ref={takeLostFocus}
        role="alert"
        tabIndex={-1}
      >
        <p>{locales.LINK_INVALID}</p>
        <p>{locales.TRY_NEW_PASSWORD}</p>
      </div>
      <WayToSignIn />
    </>
  );
}
