import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { Role, SessionChangeKind } from 'modules/api/constants';

describe('sessionChannel', async () => {
  const { default: sessionChannel } = await import('.');

  describe('function', () => {
    describe('subscribe()', () => {
      it('should pass each published change to every listener', () => {
        const firstSpy = vi.fn();
        const secondSpy = vi.fn();
        onTestFinished(sessionChannel.subscribe(firstSpy));
        onTestFinished(sessionChannel.subscribe(secondSpy));

        sessionChannel.publish({ kind: SessionChangeKind.Ended });

        expect(firstSpy).toHaveBeenCalledExactlyOnceWith({ kind: 'ended' });
        expect(secondSpy).toHaveBeenCalledExactlyOnceWith({ kind: 'ended' });
      });

      it('should pass nothing on after unsubscribing', () => {
        const listenerSpy = vi.fn();
        const unsubscribe = sessionChannel.subscribe(listenerSpy);

        unsubscribe();
        sessionChannel.publish({ kind: SessionChangeKind.Ended });

        expect(listenerSpy).not.toHaveBeenCalled();
      });
    });

    describe('bindPublisher()', () => {
      const signedOut = { kind: SessionChangeKind.SignedOut } as const;
      const signedIn = {
        kind: SessionChangeKind.SignedIn,
        account: {
          id: 'learner-3',
          name: 'Ton',
          email: 'ton@example.com',
          role: Role.Learner,
          points: 5,
        },
      } as const;
      const ended = { kind: SessionChangeKind.Ended } as const;
      const changed = {
        kind: SessionChangeKind.AccountChanged,
        changes: { points: 40 },
      } as const;

      it.each([
        ['nothing', []],
        ['an ended session', [ended]],
        ['an account change', [changed]],
      ])('should publish after %s since binding', (_case, between) => {
        const listenerSpy = vi.fn();
        onTestFinished(sessionChannel.subscribe(listenerSpy));
        const publishReply = sessionChannel.bindPublisher();
        between.forEach((change) => sessionChannel.publish(change));
        listenerSpy.mockClear();

        publishReply(changed);

        expect(listenerSpy).toHaveBeenCalledExactlyOnceWith(changed);
      });

      it.each([
        ['a sign in', signedIn],
        ['a sign out', signedOut],
      ])('should publish nothing after %s since binding', (_case, between) => {
        const listenerSpy = vi.fn();
        onTestFinished(sessionChannel.subscribe(listenerSpy));
        const publishReply = sessionChannel.bindPublisher();
        sessionChannel.publish(between);
        listenerSpy.mockClear();

        publishReply(changed);

        expect(listenerSpy).not.toHaveBeenCalled();
      });

      it('should count a sign in before the listeners hear of it', () => {
        const listenerSpy = vi.fn();
        const publishers: ((change: typeof changed) => void)[] = [];
        onTestFinished(
          sessionChannel.subscribe((change) => {
            listenerSpy(change);
            if (change.kind === SessionChangeKind.SignedIn) {
              publishers.push(sessionChannel.bindPublisher());
            }
          }),
        );

        sessionChannel.publish(signedIn);
        publishers[0]?.(changed);

        expect(listenerSpy).toHaveBeenLastCalledWith(changed);
      });
    });
  });
});
