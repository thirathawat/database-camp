import type { Problem } from 'modules/api/types';
import type { RequestKind } from 'modules/course/constants';

/** A request under way; each one is its own object. */
export interface PendingRequest {
  kind: RequestKind;
}

/** Requests of which only one is ever under way. */
export interface ExclusiveRequest {
  /** The request under way, which tells it apart from the ones after it. */
  pendingRequest?: PendingRequest;
  /** What is under way now. */
  pendingKind?: RequestKind;
  /**
   * Sends the request, unless another is under way.
   *
   * @returns Why it failed; nothing when it succeeded or was not sent
   */
  sendAs: (
    kind: RequestKind,
    request: () => Promise<unknown>,
  ) => Promise<Problem | undefined>;
}
