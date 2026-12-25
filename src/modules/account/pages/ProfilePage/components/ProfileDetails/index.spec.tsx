import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Profile, Session } from 'modules/api/types';
import type { RenameFormProps } from 'modules/account/pages/ProfilePage/components/RenameForm/types';

describe('<ProfileDetails />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  const RenameFormSpy = vi.fn<(props: RenameFormProps) => ReactNode>(
    () => null,
  );
  const SignOutButtonSpy = vi.fn<() => ReactNode>(() => null);

  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/account/pages/ProfilePage/components/RenameForm', () => ({
    default: RenameFormSpy,
  }));
  vi.doMock(
    'modules/account/pages/ProfilePage/components/SignOutButton',
    () => ({
      default: SignOutButtonSpy,
    }),
  );
  const { default: ProfileDetails } = await import('.');

  const profile: Profile = {
    id: 'learner-1',
    name: 'Mint',
    points: 30,
    rank: 1,
    joinedAt: '2026-12-01T03:00:00Z',
    badges: [{ examId: 'design-exam', name: 'Designer' }],
    topics: [
      { id: 'design', title: 'Design', completedCount: 2, activityCount: 8 },
    ],
  };

  const signedInAs = (id: string): Session => ({
    status: SessionStatus.SignedIn,
    account: {
      id,
      name: 'Mint J',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 10,
    },
  });

  const name = () => screen.getByRole('heading', { level: 1 }).textContent;
  const ownAccount = () => screen.queryByRole('heading', { name: 'บัญชีของคุณ' });

  beforeEach(() => {
    useSessionContextSpy.mockReturnValue(signedInAs('learner-9'));
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the learner, badges and progress without settings', () => {
        render(<ProfileDetails profile={profile} />);

        expect(name()).toBe('Mint');
        expect(screen.getByText('30 แต้ม')).toBeDefined();
        expect(screen.getByText('อันดับ 1')).toBeDefined();
        expect(screen.getByText('เข้าร่วมเมื่อ 1 ธันวาคม 2569')).toBeDefined();
        expect(screen.getByText('Designer')).toBeDefined();
        expect(screen.getByText('ทำแล้ว 2 จาก 8 กิจกรรม')).toBeDefined();
        expect(ownAccount()).toBeNull();
        expect(RenameFormSpy).not.toHaveBeenCalled();
        expect(SignOutButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('profile is the own one', () => {
    beforeEach(() => {
      useSessionContextSpy.mockReturnValue(signedInAs('learner-1'));
    });

    describe('display', () => {
      it('should take name and points from the session', () => {
        render(<ProfileDetails profile={profile} />);

        expect(name()).toBe('Mint J');
        expect(screen.getByText('10 แต้ม')).toBeDefined();
        expect(screen.getByText('อันดับ 1')).toBeDefined();
      });

      it('should offer changing the name and signing out', () => {
        render(<ProfileDetails profile={profile} />);

        expect(ownAccount()).not.toBeNull();
        expect(RenameFormSpy.mock.calls[0]?.[0]).toEqual({ name: 'Mint J' });
        expect(SignOutButtonSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
