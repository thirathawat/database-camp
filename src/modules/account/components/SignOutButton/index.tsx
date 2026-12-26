import { useRef } from 'react';
import Button from 'common/components/Button';
import FailedStatus from 'common/components/FailedStatus';
import focusInView from 'common/utils/focusInView';
import useRequest from 'modules/api/hooks/useRequest';
import signOut from 'modules/api/services/signOut';
import * as locales from './locales';
import styles from './styles.module.css';

export default function SignOutButton() {
  const { isSending, problem, send } = useRequest();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleSignOut = () => void send(signOut);

  const handleRetry = () => {
    focusInView(buttonRef.current);
    handleSignOut();
  };

  return (
    <div className={styles.signOut}>
      <Button
        ref={buttonRef}
        variant="soft"
        workingLabel={isSending ? locales.SENDING : undefined}
        onClick={handleSignOut}
      >
        {locales.SIGN_OUT}
      </Button>
      {problem && (
        <FailedStatus message={locales.FAILED} onRetry={handleRetry} />
      )}
    </div>
  );
}
