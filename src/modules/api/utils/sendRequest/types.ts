/** One request of the API. */
export interface SendRequestParams {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Below `/api`, with every ID in it encoded. */
  path: string;
  body?: object;
  /** Cancels a load. */
  signal?: AbortSignal;
}
