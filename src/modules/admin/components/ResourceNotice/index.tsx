import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import * as adminLocales from 'modules/admin/locales';
import { RefusalCode, ResourceStatus } from 'modules/api/constants';
import type { ResourceNoticeProps } from './types';

/** Takes the place of what a page loads until it is there. */
export default function ResourceNotice({
  resource,
  message,
}: ResourceNoticeProps) {
  switch (resource.status) {
    case ResourceStatus.Loading:
      return <LoadingStatus />;
    case ResourceStatus.Failed:
      return resource.problem.code === RefusalCode.AdminOnly ? (
        <ChangeProblem>{adminLocales.NOT_ADMIN}</ChangeProblem>
      ) : (
        <FailedStatus
          message={message}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      );
    case ResourceStatus.NotFound:
      return <p>{message}</p>;
    case ResourceStatus.Ready:
      return null;
  }
}
