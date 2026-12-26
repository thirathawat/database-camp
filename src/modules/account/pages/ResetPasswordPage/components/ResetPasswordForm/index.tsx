import { useRef, useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import Button from 'common/components/Button';
import FailedStatus from 'common/components/FailedStatus';
import TextField from 'common/components/TextField';
import focusInView from 'common/utils/focusInView';
import useFieldErrors from 'modules/account/hooks/useFieldErrors';
import * as accountLocales from 'modules/account/locales';
import formStyles from 'modules/account/styles/form.module.css';
import findPasswordMistake from 'modules/account/utils/findPasswordMistake';
import InvalidResetLinkNotice from 'modules/account/pages/ResetPasswordPage/components/InvalidResetLinkNotice';
import WayToSignIn from 'modules/account/pages/ResetPasswordPage/components/WayToSignIn';
import { RefusalCode } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import resetPassword from 'modules/api/services/resetPassword';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import { PASSWORD_REFUSAL } from './constants';
import type { ResetPasswordFormProps } from './types';

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { isSending, problem, send } = useRequest();
  const [isReset, setReset] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const refusal =
    problem?.code === RefusalCode.PasswordInvalid
      ? PASSWORD_REFUSAL
      : undefined;
  const { errorOf, showMistakes, handleFieldChange } =
    useFieldErrors<'password'>({ formRef, refusal });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password'));
    if (showMistakes({ password: findPasswordMistake(password) })) {
      return;
    }
    const failure = await send(() => resetPassword({ token, password }));
    if (!failure) {
      setReset(true);
    }
  };

  const handleRetry = () => {
    focusInView(submitRef.current);
    formRef.current?.requestSubmit();
  };

  // NOTE: Rendered rather than navigated to in the handler, so that a reply
  // does not pull back a person who has left the page.
  if (isReset) {
    return <Navigate to={SitePath.Course} replace />;
  }
  if (problem?.code === RefusalCode.ResetLinkInvalid) {
    return <InvalidResetLinkNotice />;
  }
  return (
    <form
      className={formStyles.form}
      ref={formRef}
      noValidate
      onChange={handleFieldChange}
      onSubmit={handleSubmit}
    >
      <TextField
        label={locales.NEW_PASSWORD}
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
        {accountLocales.RESET_PASSWORD}
      </Button>
      {problem && !refusal && (
        <>
          <FailedStatus
            message={locales.UNCONFIRMED_RESET}
            onRetry={handleRetry}
          />
          <WayToSignIn />
        </>
      )}
    </form>
  );
}
