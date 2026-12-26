import { useRef, useState, type FormEvent, type SubmitEvent } from 'react';
import Button from 'common/components/Button';
import TextField from 'common/components/TextField';
import focusInView from 'common/utils/focusInView';
import RequestFailure from 'modules/account/components/RequestFailure';
import useFieldErrors from 'modules/account/hooks/useFieldErrors';
import useRequest from 'modules/api/hooks/useRequest';
import * as accountLocales from 'modules/account/locales';
import formStyles from 'modules/account/styles/form.module.css';
import findNameMistake from 'modules/account/utils/findNameMistake';
import { RefusalCode } from 'modules/api/constants';
import renameAccount from 'modules/api/services/renameAccount';
import * as locales from './locales';
import styles from './styles.module.css';
import type { RenameFormProps } from './types';

export default function RenameForm({ name }: RenameFormProps) {
  const { isSending, problem, send } = useRequest();
  const [isSaved, setSaved] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const isRefused = problem?.code === RefusalCode.NameInvalid;
  const { errorOf, showMistakes, handleFieldChange } = useFieldErrors<'name'>({
    formRef,
    refusal: isRefused
      ? { field: 'name', message: accountLocales.NAME_REFUSED }
      : undefined,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entered = String(new FormData(event.currentTarget).get('name'));
    setSaved(false);
    if (showMistakes({ name: findNameMistake(entered) })) {
      return;
    }
    const failure = await send(() => renameAccount(entered));
    setSaved(!failure);
  };

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    setSaved(false);
    handleFieldChange(event);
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
      onChange={handleChange}
      onSubmit={handleSubmit}
    >
      <TextField
        label={accountLocales.NAME}
        name="name"
        autoComplete="nickname"
        defaultValue={name}
        rule={accountLocales.NAME_RULE}
        readOnly={isSending}
        errorMessage={errorOf('name')}
      />
      <Button
        ref={submitRef}
        type="submit"
        workingLabel={isSending ? locales.SENDING : undefined}
      >
        {locales.SAVE}
      </Button>
      <p className={styles.saved} role="status">
        {isSaved && locales.SAVED}
      </p>
      {problem && !isRefused && (
        <RequestFailure code={problem.code} onRetry={handleRetry} />
      )}
    </form>
  );
}
