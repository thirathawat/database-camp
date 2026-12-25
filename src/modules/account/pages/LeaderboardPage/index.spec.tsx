import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { Leaderboard } from 'modules/api/types';

describe('<LeaderboardPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchLeaderboardSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Leaderboard>) => Resource<Leaderboard>>();

  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchLeaderboard', () => ({
    default: fetchLeaderboardSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: LeaderboardPage } = await import('.');

  const mint = { id: 'learner-1', name: 'Mint', points: 30, rank: 4 };
  const ton = { id: 'learner-3', name: 'Ton', points: 40, rank: 1 };

  const stubReady = (data: Leaderboard) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      data,
      reload: reloadSpy,
      isReloading: false,
    });

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const renderPage = () =>
    render(<LeaderboardPage />, { wrapper: MemoryRouter });
  const names = () =>
    screen.queryAllByRole('link').map((link) => link.textContent);
  const viewerRows = () =>
    screen
      .queryAllByRole('listitem')
      .filter((row) => row.textContent.includes('(คุณ)'))
      .map((row) => row.querySelector('a')?.textContent);

  beforeEach(() => {
    stubReady({ learners: [ton, mint], viewer: mint });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should put the own rank before the learners', () => {
        renderPage();

        expect(title()).toBe('อันดับ');
        expect(screen.getByText('อันดับของคุณ').parentElement?.textContent).toBe(
          'อันดับของคุณ4',
        );
        expect(names()).toEqual(['Ton', 'Mint']);
        expect(viewerRows()).toEqual(['Mint']);
      });

      it('should load the leaderboard', async () => {
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(fetchLeaderboardSpy).toHaveBeenCalledExactlyOnceWith({ signal });
      });
    });
  });

  describe('viewer is an admin', () => {
    describe('display', () => {
      it('should say that there is no rank', () => {
        stubReady({ learners: [mint] });

        renderPage();

        expect(
          screen.getByText('บัญชีผู้ดูแลไม่มีอันดับ และไม่อยู่ในรายชื่อนี้'),
        ).toBeDefined();
        expect(screen.queryByText('อันดับของคุณ')).toBeNull();
        expect(names()).toEqual(['Mint']);
        expect(viewerRows()).toEqual([]);
      });
    });
  });

  describe('no learner is listed', () => {
    describe('display', () => {
      it('should say so in place of the list', () => {
        stubReady({ learners: [] });

        renderPage();

        expect(screen.getByText('ยังไม่มีผู้เรียนในรายชื่อ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });

  describe('leaderboard is loading', () => {
    describe('display', () => {
      it('should keep the title above the loading status', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(title()).toBe('อันดับ');
        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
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

        expect(said()).toContain('โหลดอันดับไม่สำเร็จ');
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

  describe('server does not know the leaderboard', () => {
    describe('display', () => {
      it('should say that it could not be loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByText('โหลดอันดับไม่สำเร็จ')).toBeDefined();
      });
    });
  });
});
