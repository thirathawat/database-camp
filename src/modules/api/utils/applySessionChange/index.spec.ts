import { describe, expect, it } from 'vitest';
import { Role, SessionChangeKind, SessionStatus } from 'modules/api/constants';

describe('applySessionChange()', async () => {
  const { default: applySessionChange } = await import('.');

  const account = {
    id: 'learner-1',
    name: 'Mint',
    email: 'mint@example.com',
    role: Role.Learner,
    points: 30,
  };
  const loading = { status: SessionStatus.Loading } as const;
  const signedIn = { status: SessionStatus.SignedIn, account } as const;
  const left = {
    status: SessionStatus.SignedOut,
    wasDeliberate: true,
  } as const;
  const ended = {
    status: SessionStatus.SignedOut,
    wasDeliberate: false,
  } as const;

  it.each([
    ['loading', loading],
    ['signed out', ended],
    ['signed in', signedIn],
  ])('should be signed in after signing in when %s', (_case, session) => {
    const change = { kind: SessionChangeKind.SignedIn, account } as const;

    expect(applySessionChange(session, change)).toStrictEqual(signedIn);
  });

  it('should be signed out on purpose after signing out', () => {
    const change = { kind: SessionChangeKind.SignedOut } as const;

    expect(applySessionChange(signedIn, change)).toStrictEqual(left);
  });

  it.each([
    ['loading', loading],
    ['signed in', signedIn],
  ])(
    'should be signed out without purpose when the session ends while %s',
    (_case, session) => {
      const change = { kind: SessionChangeKind.Ended } as const;

      expect(applySessionChange(session, change)).toStrictEqual(ended);
    },
  );

  it('should stay signed out on purpose when a late reply says the session ended', () => {
    const change = { kind: SessionChangeKind.Ended } as const;

    expect(applySessionChange(left, change)).toBe(left);
  });

  it('should change only what the account change names', () => {
    const change = {
      kind: SessionChangeKind.AccountChanged,
      changes: { points: 40 },
    } as const;

    expect(applySessionChange(signedIn, change)).toStrictEqual({
      status: SessionStatus.SignedIn,
      account: { ...account, points: 40 },
    });
  });

  it.each([
    ['loading', loading],
    ['signed out', left],
  ])(
    'should not sign in through an account change when %s',
    (_case, session) => {
      const change = {
        kind: SessionChangeKind.AccountChanged,
        changes: { name: 'Mint J' },
      } as const;

      expect(applySessionChange(session, change)).toBe(session);
    },
  );
});
