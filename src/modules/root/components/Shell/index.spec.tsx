import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';
import type { AppHeaderProps } from 'modules/root/components/AppHeader/types';
import type { UsePageHeadingParams } from './hooks/usePageHeading/types';
import type { UseScrollRestorationParams } from './hooks/useScrollRestoration/types';

describe('<Shell />', async () => {
  const retrySpy = vi.fn();
  const useSessionContextSpy = vi.fn<() => Session>();
  const usePageHeadingSpy = vi.fn<(params: UsePageHeadingParams) => void>();
  const useIsNavigationHiddenSpy =
    vi.fn<(main: HTMLElement | null) => boolean>();
  const useDiscardDraftsSpy = vi.fn();
  const useScrollRestorationSpy =
    vi.fn<(params: UseScrollRestorationParams) => void>();
  const AppHeaderSpy = vi.fn<(props: AppHeaderProps) => ReactNode>(() => null);

  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/exam/hooks/useDiscardDraftsOnSignOut', () => ({
    default: useDiscardDraftsSpy,
  }));
  vi.doMock('./hooks/usePageHeading', () => ({ default: usePageHeadingSpy }));
  vi.doMock('./hooks/useIsNavigationHidden', () => ({
    default: useIsNavigationHiddenSpy,
  }));
  vi.doMock('./hooks/useScrollRestoration', () => ({
    default: useScrollRestorationSpy,
  }));
  vi.doMock('modules/root/components/AppHeader', () => ({
    default: AppHeaderSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: Shell } = await import('.');

  const renderShell = () => {
    const router = createMemoryRouter(
      [
        {
          element: <Shell />,
          children: [
            { path: '/course', element: <p>หน้าคอร์ส</p> },
            { path: '/exams', element: <p>หน้าแบบทดสอบ</p> },
          ],
        },
      ],
      { initialEntries: ['/course'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  beforeEach(() => {
    useSessionContextSpy.mockReturnValue({
      status: SessionStatus.SignedOut,
      wasDeliberate: false,
    });
    useIsNavigationHiddenSpy.mockReturnValue(false);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should frame the page with the header and follow its title', () => {
        renderShell();

        const main = screen.getByRole('main');
        expect(main.textContent).toBe('หน้าคอร์ส');
        expect(AppHeaderSpy.mock.lastCall?.[0]).toEqual({
          isNavigationHidden: false,
        });
        expect(usePageHeadingSpy.mock.lastCall?.[0]).toEqual({
          main,
          pathname: '/course',
        });
        expect(useIsNavigationHiddenSpy.mock.lastCall?.[0]).toBe(main);
      });

      it('should see to it that signing out discards exam answers', () => {
        renderShell();

        expect(useDiscardDraftsSpy).toHaveBeenCalled();
      });

      it('should tell the header when the page hides the navigation', () => {
        useIsNavigationHiddenSpy.mockReturnValue(true);

        renderShell();

        expect(AppHeaderSpy.mock.lastCall?.[0]).toEqual({
          isNavigationHidden: true,
        });
      });

      it('should keep the place of each entry of the history', async () => {
        const router = renderShell();

        await act(() => router.navigate('/exams'));

        const params = useScrollRestorationSpy.mock.lastCall?.[0];
        expect(params?.main).toBe(screen.getByRole('main'));
        expect(params?.location.pathname).toBe('/exams');
        expect(params?.location.key).toBe(router.state.location.key);
      });
    });

    describe('event', () => {
      it('should move the focus into the page when skip to the content', async () => {
        const user = userEvent.setup();
        const router = renderShell();
        const link = screen.getByRole('link', { name: 'ข้ามไปเนื้อหา' });

        await user.click(link);

        const main = screen.getByRole('main');
        expect(document.activeElement).toBe(main);
        expect(link.getAttribute('href')).toBe(`#${main.id}`);
        expect(router.state.location.hash).toBe('');
      });
    });
  });

  describe('session is loading', () => {
    describe('display', () => {
      it('should hold the page back', () => {
        useSessionContextSpy.mockReturnValue({ status: SessionStatus.Loading });

        renderShell();

        expect(screen.getByRole('main').textContent).toBe('กำลังโหลด');
      });
    });
  });

  describe('session failed to load', () => {
    const stubFailed = (isRetrying: boolean) =>
      useSessionContextSpy.mockReturnValue({
        status: SessionStatus.Failed,
        retry: retrySpy,
        isRetrying,
      });

    describe('display', () => {
      it('should say so, holding the page back while it tries again', () => {
        stubFailed(true);

        renderShell();

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดบัญชีไม่สำเร็จ',
        );
        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeDefined();
        expect(screen.queryByText('หน้าคอร์ส')).toBeNull();
      });
    });

    describe('event', () => {
      it('should try again when click the button', async () => {
        stubFailed(false);
        const user = userEvent.setup();
        renderShell();

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(retrySpy).toHaveBeenCalledOnce();
      });
    });
  });
});
