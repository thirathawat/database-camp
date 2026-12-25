import FailedStatus from 'common/components/FailedStatus';
import * as locales from 'modules/account/locales';
import { LocalProblemCode } from 'modules/api/constants';
import type { RequestFailureProps } from './types';

/** A request whose outcome is unknown, with a way to send it again. */
export default function RequestFailure({ code, onRetry }: RequestFailureProps) {
  const message =
    code === LocalProblemCode.NoReply ? locales.NO_REPLY : locales.UNCONFIRMED;

  return <FailedStatus message={message} onRetry={onRetry} />;
}
