import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { SessionChangeKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('renameAccount()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: renameAccount } = await import('.');

  it('should send the name and resolve with the account', async () => {
    const readRequests = stubReply({
      body: readSample('responses/account.json'),
    });

    const account = await renameAccount('Mint J');

    expect(account).toStrictEqual(readSample('responses/account.json'));
    expect(readRequests()).toStrictEqual([
      {
        method: 'PATCH',
        url: '/api/me',
        body: readSample('requests/rename.json'),
      },
    ]);
  });

  it('should change the name of the session to what the server kept', async () => {
    stubReply({ body: readSample('responses/account.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await renameAccount('  Mint  ');

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.AccountChanged,
      changes: { name: 'Mint' },
    });
  });
});
