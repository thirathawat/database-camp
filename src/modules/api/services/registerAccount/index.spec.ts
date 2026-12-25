import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { SessionChangeKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('registerAccount()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: registerAccount } = await import('.');

  it.each(['responses/account.json'])(
    'should send only the fields and resolve with %s',
    async (sample) => {
      const readRequests = stubReply({
        body: readSample(sample),
      });
      const form = {
        name: 'Mint',
        email: 'mint@example.com',
        password: 'correct horse',
        isTouched: true,
      };

      const account = await registerAccount(form);

      expect(account).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        {
          method: 'POST',
          url: '/api/accounts',
          body: readSample('requests/register.json'),
        },
      ]);
    },
  );

  it('should sign the session in with the account', async () => {
    stubReply({ body: readSample('responses/account.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await registerAccount({
      name: 'Mint',
      email: 'mint@example.com',
      password: 'correct horse',
    });

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.SignedIn,
      account: readSample('responses/account.json'),
    });
  });

  it('should sign the session in even after a sign-out meanwhile', async () => {
    stubReply({ body: readSample('responses/account.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    const pending = registerAccount({
      name: 'Mint',
      email: 'mint@example.com',
      password: 'correct horse',
    });
    sessionChannel.publish({ kind: SessionChangeKind.SignedOut });
    await pending;

    expect(listenerSpy).toHaveBeenLastCalledWith({
      kind: SessionChangeKind.SignedIn,
      account: readSample('responses/account.json'),
    });
  });
});
