import { CircleAlert } from 'lucide-react';
import { useRef, type SubmitEvent } from 'react';
import Button from 'common/components/Button';
import TextField from 'common/components/TextField';
import focusInView from 'common/utils/focusInView';
import focusUnlessMovedOn from 'common/utils/focusUnlessMovedOn';
import RequestFailure from 'modules/account/components/RequestFailure';
import useFieldErrors from 'modules/account/hooks/useFieldErrors';
import useRequest from 'modules/api/hooks/useRequest';
import * as accountLocales from 'modules/account/locales';
import formStyles from 'modules/account/styles/form.module.css';
import { RefusalCode } from 'modules/api/constants';
import signIn from 'modules/api/services/signIn';
import type { SignInParams } from 'modules/api/services/signIn/types';
import * as locales from './locales';
import { REFUSAL_MESSAGE_MAPPER } from './mappers';
import styles from './styles.module.css';

export default function SignInForm() {
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<keyof SignInParams>({
    formRef,
  });
  const refusal = problem && REFUSAL_MESSAGE_MAPPER[problem.code];

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const credentials = {
      email: String(data.get('email')),
      password: String(data.get('password')),
    };
    const found = {
      email: credentials.email.trim()
        ? undefined
        : accountLocales.EMAIL_MISSING,
      password: credentials.password
        ? undefined
        : accountLocales.PASSWORD_MISSING,
    };
    if (showMistakes(found)) {
      return;
    }
    const failure = await send(() => signIn(credentials));
    const password = passwordRef.current;
    if (failure?.code === RefusalCode.CredentialsWrong && password) {
      password.value = '';
      focusUnlessMovedOn({ target: password, origin: formRef.current });
    }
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
      onSubmit={handleSubmit}
    >
      <TextField
        label={accountLocales.EMAIL}
        name="email"
        type="email"
        autoComplete="username"
        readOnly={isSending}
        errorMessage={errorOf('email')}
      />
      <TextField
        ref={passwordRef}
        label={accountLocales.PASSWORD}
        name="password"
        type="password"
        autoComplete="current-password"
        readOnly={isSending}
        errorMessage={errorOf('password')}
      />
      {refusal && (
        <p className={styles.refusal} role="alert">
          <CircleAlert aria-hidden="true" />
          {refusal}
        </p>
      )}
      <Button
        className={formStyles.submit}
        ref={submitRef}
        type="submit"
        workingLabel={isSending ? locales.SENDING : undefined}
      >
        {accountLocales.SIGN_IN}
      </Button>
      {problem && !refusal && (
        <RequestFailure code={problem.code} onRetry={handleRetry} />
      )}
    </form>
  );
}
