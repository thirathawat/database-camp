import { useState } from 'react';
import { Link } from 'react-router';
import SignOutButton from 'modules/account/components/SignOutButton';
import * as accountLocales from 'modules/account/locales';
import takeLostFocus from 'modules/account/pages/ResetPasswordPage/utils/takeLostFocus';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';

/**
 * The way to sign in with a new password. Signing in is closed to whoever is
 * signed in, who therefore gets the way to sign out first.
 */
export default function WayToSignIn() {
  const session = useSessionContext();
  const isSignedIn = session.status === SessionStatus.SignedIn;
  const [wasSignedIn] = useState(isSignedIn);

  if (isSignedIn) {
    return (
      <>
        <p>{locales.SIGN_OUT_FIRST}</p>
        <SignOutButton />
      </>
    );
  }
  // NOTE: The link takes the place of the button that had the focus only after
  // a sign-out; shown from the start, it must leave the focus alone.
  return (
    <Link ref={wasSignedIn ? takeLostFocus : undefined} to={SitePath.SignIn}>
      {accountLocales.SIGN_IN}
    </Link>
  );
}
