/**
 * Makes the ID of a new attempt. `crypto.randomUUID` would not do: a browser
 * has it only over HTTPS and on localhost.
 *
 * @returns 16 random bytes as hex
 *
 * @example
 * ```ts
 * const attemptId = createAttemptId()
 * ```
 */
export default function createAttemptId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}
