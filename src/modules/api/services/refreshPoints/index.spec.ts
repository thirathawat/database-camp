import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { SessionChangeKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('refreshPoints()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: refreshPoints } = await import('.');

  it('should tell the session the points of the account', async () => {
    const readRequests = stubReply({
      body: readSample('responses/account.json'),
    });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await refreshPoints();

    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/me', body: undefined },
    ]);
    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.AccountChanged,
      changes: { points: 30 },
    });
  });

  it('should leave the points alone when the account cannot be loaded', async () => {
    stubReply({ status: 500 });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await expect(refreshPoints()).rejects.toThrow();

    expect(listenerSpy).not.toHaveBeenCalled();
  });
});
