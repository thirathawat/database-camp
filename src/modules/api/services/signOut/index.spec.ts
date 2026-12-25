import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { LocalProblemCode, SessionChangeKind } from 'modules/api/constants';
import stubReply from 'modules/api/testUtils/stubReply';

describe('signOut()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: signOut } = await import('.');

  it('should end the session on the server and then here', async () => {
    const readRequests = stubReply({ status: 204 });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await signOut();

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.SignedOut,
    });

    expect(readRequests()).toStrictEqual([
      { method: 'DELETE', url: '/api/session', body: undefined },
    ]);
  });

  it('should not sign out here while the server does not reply', async () => {
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('down')));

    await expect(signOut()).rejects.toHaveProperty('problem', {
      code: LocalProblemCode.NoReply,
    });

    expect(listenerSpy).not.toHaveBeenCalled();
  });
});
