import * as v from 'valibot';
import {
  LocalProblemCode,
  REFUSAL_SCHEMA,
  RefusalCode,
  SessionChangeKind,
} from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import sessionChannel from 'modules/api/utils/sessionChannel';
import { REPLY_TIMEOUT_MS } from './constants';
import type { SendRequestParams } from './types';

/**
 * Sends a request and checks the reply against the contract.
 *
 * @param params - The request, with the schema of its reply unless the reply
 *   has no content
 * @returns The decoded reply
 * @throws {ApiError} When the server refuses, does not reply in time or breaks
 *   the contract. A `SIGNED_OUT` refusal also ends the session
 * @throws The reason of `signal` when the caller cancelled
 *
 * @example
 * ```ts
 * sendRequest({ method: 'GET', path: '/me', schema: ACCOUNT_SCHEMA })
 * ```
 */
function sendRequest<Schema extends v.GenericSchema>(
  params: SendRequestParams & { schema: Schema },
): Promise<v.InferOutput<Schema>>;
function sendRequest(params: SendRequestParams): Promise<void>;
async function sendRequest({
  schema,
  ...request
}: SendRequestParams & { schema?: v.GenericSchema }): Promise<unknown> {
  const publishReply = sessionChannel.bindPublisher();
  const { response, text } = await fetchReply(request);
  if (!response.ok) {
    const problem = readRefusal(text);
    if (problem.code === RefusalCode.SignedOut) {
      publishReply({ kind: SessionChangeKind.Ended });
    }
    throw new ApiError(problem);
  }
  if (!schema) {
    if (response.status !== 204) {
      throw new ApiError({ code: LocalProblemCode.ReplyUnreadable });
    }
    return undefined;
  }
  const reply = v.safeParse(schema, parseJson(text));
  if (!reply.success) {
    throw new ApiError({ code: LocalProblemCode.ReplyUnreadable });
  }
  return reply.output;
}

export default sendRequest;

async function fetchReply({ method, path, body, signal }: SendRequestParams) {
  signal?.throwIfAborted();
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, REPLY_TIMEOUT_MS);
  signal?.addEventListener('abort', abort);
  try {
    const response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      signal: controller.signal,
      ...(body && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
    return { response, text: await response.text() };
  } catch {
    signal?.throwIfAborted();
    throw new ApiError({ code: LocalProblemCode.NoReply });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

function readRefusal(text: string): Problem {
  const refusal = v.safeParse(REFUSAL_SCHEMA, parseJson(text));
  return refusal.success
    ? refusal.output.error
    : { code: RefusalCode.Unexpected };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
