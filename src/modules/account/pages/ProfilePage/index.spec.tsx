import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { Profile } from 'modules/api/types';
import type { ProfileDetailsProps } from './components/ProfileDetails/types';

describe('<ProfilePage />', async () => {
  const reloadSpy = vi.fn();
  const fetchProfileSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Profile>) => Resource<Profile>>();
  const ProfileDetailsSpy = vi.fn<(props: ProfileDetailsProps) => ReactNode>(
    () => null,
  );

  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchProfile', () => ({
    default: fetchProfileSpy,
  }));
  vi.doMock('./components/ProfileDetails', () => ({
    default: ProfileDetailsSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ProfilePage } = await import('.');

  const profile: Profile = {
    id: 'learner-1',
    name: 'Mint',
    points: 30,
    rank: 1,
    joinedAt: '2026-12-01T03:00:00Z',
    badges: [],
    topics: [],
  };

  const renderPage = () =>
    render(
      <MemoryRouter initialEntries={['/learners/learner-1']}>
        <Routes>
          <Route path="/learners/:learnerId" element={<ProfilePage />} />
        </Routes>
      </MemoryRouter>,
    );

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;

  beforeEach(() => {
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      data: profile,
      reload: reloadSpy,
      isReloading: false,
    });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the details of the profile', () => {
        renderPage();

        expect(ProfileDetailsSpy).toHaveBeenCalledExactlyOnceWith(
          { profile },
          undefined,
        );
      });

      it('should load the profile of the address', async () => {
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('learner-1');
        expect(fetchProfileSpy).toHaveBeenCalledExactlyOnceWith({
          learnerId: 'learner-1',
          signal,
        });
      });
    });
  });

  describe('profile is loading', () => {
    describe('display', () => {
      it('should show only that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('loading failed', () => {
    const stubFailed = (isReloading: boolean) =>
      useResourceSpy.mockReturnValue({
        status: ResourceStatus.Failed,
        problem: { code: LocalProblemCode.NoReply },
        reload: reloadSpy,
        isReloading,
      });
    const said = () => screen.getByRole('alert').textContent;

    describe('display', () => {
      it('should say what could not be loaded and that it is trying again', () => {
        stubFailed(true);

        renderPage();

        expect(title()).toBe('โปรไฟล์');
        expect(said()).toContain('โหลดโปรไฟล์ไม่สำเร็จ');
        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should load again when click the button', async () => {
        stubFailed(false);
        const user = userEvent.setup();
        renderPage();

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(reloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('profile does not exist', () => {
    describe('display', () => {
      it('should say so and lead to the course', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(title()).toBe('ไม่มีโปรไฟล์นี้');
        expect(
          screen
            .getByRole('link', { name: 'ไปที่คอร์สเรียน' })
            .getAttribute('href'),
        ).toBe('/course');
      });
    });
  });
});
