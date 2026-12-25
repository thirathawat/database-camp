import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { SessionChangeKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('openHint()', async () => {
  const { default: sessionChannel } =
    await import('modules/api/utils/sessionChannel');
  const { default: openHint } = await import('.');

  const hint = { activityId: 'choice', hintId: 'choice-2', cost: 20 };

  it('should open the hint at the cost that was shown', async () => {
    const readRequests = stubReply({
      body: readSample('responses/hint.json'),
    });

    const openedHint = await openHint(hint);

    expect(openedHint).toStrictEqual(readSample('responses/hint.json'));
    expect(readRequests()).toStrictEqual([
      {
        method: 'PUT',
        url: '/api/activities/choice/hints/choice-2',
        body: readSample('requests/open-hint.json'),
      },
    ]);
  });

  it('should encode both IDs in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/hint.json'),
    });

    await openHint({ activityId: 'a/b', hintId: 'c?d', cost: 0 });

    expect(readRequests()[0]?.url).toBe('/api/activities/a%2Fb/hints/c%3Fd');
  });

  it('should pass the points left on to the session', async () => {
    stubReply({ body: readSample('responses/hint.json') });
    const listenerSpy = vi.fn();
    onTestFinished(sessionChannel.subscribe(listenerSpy));

    await openHint(hint);

    expect(listenerSpy).toHaveBeenCalledExactlyOnceWith({
      kind: SessionChangeKind.AccountChanged,
      changes: { points: 10 },
    });
  });
});
