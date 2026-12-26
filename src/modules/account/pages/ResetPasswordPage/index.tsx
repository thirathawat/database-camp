import { useLocation } from 'react-router';
import AccountFrame from 'modules/account/components/AccountFrame';
import * as accountLocales from 'modules/account/locales';
import ResetPasswordForm from './components/ResetPasswordForm';
import * as locales from './locales';

export default function ResetPasswordPage() {
  // NOTE: A browser does not send the fragment, so no server log gets the token.
  const token = useLocation().hash.slice(1);

  return (
    <AccountFrame title={accountLocales.RESET_PASSWORD}>
      {token ? (
        <ResetPasswordForm key={token} token={token} />
      ) : (
        <p>{locales.LINK_INCOMPLETE}</p>
      )}
    </AccountFrame>
  );
}
