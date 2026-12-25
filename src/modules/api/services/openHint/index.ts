import { OPENED_HINT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { OpenedHint } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { OpenHintParams } from './types';

/**
 * Opens a hint, or shows an open one again without charge.
 *
 * @throws {ApiError} When the server refuses or does not reply. Trying again
 *   never charges twice
 *
 * @example
 * ```ts
 * const { text } = await openHint({ activityId, hintId: hint.id, cost: hint.cost })
 * ```
 */
export default async function openHint({
  activityId,
  hintId,
  cost,
}: OpenHintParams): Promise<OpenedHint> {
  const publishReply = sessionChannel.bindPublisher();
  const openedHint = await sendRequest({
    method: 'PUT',
    path: `/activities/${encodeURIComponent(activityId)}/hints/${encodeURIComponent(hintId)}`,
    body: { cost },
    schema: OPENED_HINT_SCHEMA,
  });
  publishReply({
    kind: SessionChangeKind.AccountChanged,
    changes: { points: openedHint.points },
  });
  return openedHint;
}
