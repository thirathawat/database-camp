import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { RefusalCode, SessionChangeKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('resetPassword()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: resetPassword } = await import('.');

  const reset = {
    token: 'MADEUPRESETTOKENFORSAMPLES',
    password: 'battery staple',
  };

  it.each(['responses/account.json', 'responses/admin-account.json'])(
    'should send only the fields and resolve with %s',
    async (sample) => {
      const readRequests = stubReply({ body: readSample(sample) });
      const form = { ...reset, isTouched: true };

      const account = await resetPassword(form);

      expect(account).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        {
          method: 'POST',
          url: '/api/password-resets',
          body: readSample('requests/reset-password.json'),
        },
      ]);
    },
  );

  it('should sign the session in with the account', async () => {
    stubReply({ body: readSample('responses/account.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await resetPassword(reset);

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.SignedIn,
      account: readSample('responses/account.json'),
    });
  });

  it('should sign the session in even after a sign-out meanwhile', async () => {
    stubReply({ body: readSample('responses/account.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    const pending = resetPassword(reset);
    sessionChannel.publish({ kind: SessionChangeKind.SignedOut });
    await pending;

    expect(listenerSpy).toHaveBeenLastCalledWith({
      kind: SessionChangeKind.SignedIn,
      account: readSample('responses/account.json'),
    });
  });

  it('should leave the session when the link is refused', async () => {
    stubReply({
      body: { error: { code: 'RESET_LINK_INVALID' } },
      status: 410,
    });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await expect(resetPassword(reset)).rejects.toMatchObject({
      problem: { code: RefusalCode.ResetLinkInvalid },
    });
    expect(listenerSpy).not.toHaveBeenCalled();
  });
});
