import { Link, useLocation } from 'react-router';
import AccountFrame from 'modules/account/components/AccountFrame';
import * as accountLocales from 'modules/account/locales';
import { SitePath } from 'modules/root/paths';
import SignInForm from './components/SignInForm';
import * as locales from './locales';

export default function SignInPage() {
  const { search } = useLocation();

  return (
    <AccountFrame title={accountLocales.SIGN_IN}>
      <SignInForm />
      <p>
        {locales.NO_ACCOUNT}{' '}
        <Link to={{ pathname: SitePath.Register, search }}>
          {accountLocales.REGISTER}
        </Link>
      </p>
      <p>{accountLocales.NO_PASSWORD_RESET}</p>
    </AccountFrame>
  );
}
