import { Link, useLocation } from 'react-router';
import AccountFrame from 'modules/account/components/AccountFrame';
import * as accountLocales from 'modules/account/locales';
import { SitePath } from 'modules/root/paths';
import RegisterForm from './components/RegisterForm';
import * as locales from './locales';

export default function RegisterPage() {
  const { search } = useLocation();

  return (
    <AccountFrame title={accountLocales.REGISTER}>
      <RegisterForm />
      <p>
        {locales.HAS_ACCOUNT}{' '}
        <Link to={{ pathname: SitePath.SignIn, search }}>
          {accountLocales.SIGN_IN}
        </Link>
      </p>
    </AccountFrame>
  );
}
