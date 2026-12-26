import { useRef, type SubmitEvent } from 'react';
import { Link, useLocation } from 'react-router';
import Button from 'common/components/Button';
import TextField from 'common/components/TextField';
import focusInView from 'common/utils/focusInView';
import RequestFailure from 'modules/account/components/RequestFailure';
import useFieldErrors from 'modules/account/hooks/useFieldErrors';
import useRequest from 'modules/api/hooks/useRequest';
import * as accountLocales from 'modules/account/locales';
import formStyles from 'modules/account/styles/form.module.css';
import findRegistrationMistakes from 'modules/account/utils/findRegistrationMistakes';
import { RefusalCode } from 'modules/api/constants';
import registerAccount from 'modules/api/services/registerAccount';
import type { RegisterAccountParams } from 'modules/api/services/registerAccount/types';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import { REFUSED_FIELD_MAPPER } from './mappers';

export default function RegisterForm() {
  const { search } = useLocation();
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const refusal = problem && REFUSED_FIELD_MAPPER[problem.code];
  const { errorOf, showMistakes, standingRefusal, handleFieldChange } =
    useFieldErrors<keyof RegisterAccountParams>({ formRef, refusal });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const registration = {
      name: String(data.get('name')),
      email: String(data.get('email')),
      password: String(data.get('password')),
    };
    if (showMistakes(findRegistrationMistakes(registration))) {
      return;
    }
    void send(() => registerAccount(registration));
  };

  const handleRetry = () => {
    focusInView(submitRef.current);
    formRef.current?.requestSubmit();
  };

  return (
    <form
      className={formStyles.form}
      ref={formRef}
      noValidate
      onChange={handleFieldChange}
      onSubmit={handleSubmit}
    >
      <TextField
        label={accountLocales.NAME}
        name="name"
        autoComplete="nickname"
        rule={accountLocales.NAME_RULE}
        readOnly={isSending}
        errorMessage={errorOf('name')}
      />
      <TextField
        label={accountLocales.EMAIL}
        name="email"
        type="email"
        autoComplete="email"
        readOnly={isSending}
        errorMessage={errorOf('email')}
      />
      {standingRefusal && problem?.code === RefusalCode.EmailTaken && (
        <Link to={{ pathname: SitePath.SignIn, search }}>
          {locales.SIGN_IN_WITH_ADDRESS}
        </Link>
      )}
      <TextField
        label={accountLocales.PASSWORD}
        name="password"
        type="password"
        autoComplete="new-password"
        rule={accountLocales.PASSWORD_RULE}
        readOnly={isSending}
        errorMessage={errorOf('password')}
      />
      <Button
        className={formStyles.submit}
        ref={submitRef}
        type="submit"
        workingLabel={isSending ? locales.SENDING : undefined}
      >
        {accountLocales.REGISTER}
      </Button>
      {problem && !refusal && (
        <RequestFailure code={problem.code} onRetry={handleRetry} />
      )}
    </form>
  );
}
