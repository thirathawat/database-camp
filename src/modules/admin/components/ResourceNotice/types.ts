import type { Resource } from 'modules/api/hooks/useResource/types';

export interface ResourceNoticeProps {
  resource: Resource<unknown>;
  /** Says what could not be loaded. */
  message: string;
}
