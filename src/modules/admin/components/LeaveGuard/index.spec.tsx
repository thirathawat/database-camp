import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useState, type ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LeaveGuard />', async () => {
  const { default: LeaveGuard } = await import('.');

  const renderPage = (page: ReactElement) => {
    const router = createMemoryRouter(
      [
        { path: '/edit', element: page },
        { path: '/edit/part', element: <p>ส่วนหนึ่ง</p> },
        { path: '/edited', element: <p>อีกหน้า</p> },
        { path: '/list', element: <p>รายการ</p> },
      ],
      { initialEntries: ['/edit'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const leave = (router: ReturnType<typeof renderPage>) =>
    act(() => router.navigate('/list'));
  const reload = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  describe('there is something to lose', () => {
    describe('event', () => {
      it('should ask before another page is opened', async () => {
        const router = renderPage(<LeaveGuard isActive />);

        await leave(router);

        expect(
          screen.getByRole('dialog', { name: 'ออกโดยไม่บันทึกไหม' }),
        ).toBeDefined();
        expect(router.state.location.pathname).toBe('/edit');
      });

      it('should let a link lead to a part of the page', async () => {
        const router = renderPage(<LeaveGuard isActive />);

        await act(() => router.navigate('#title'));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(router.state.location.hash).toBe('#title');
      });

      it('should stay when told to', async () => {
        const router = renderPage(<LeaveGuard isActive />);
        await leave(router);

        await userEvent.click(screen.getByRole('button', { name: 'อยู่หน้านี้ต่อ' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(router.state.location.pathname).toBe('/edit');
      });

      it('should go on when told to', async () => {
        const router = renderPage(<LeaveGuard isActive />);
        await leave(router);

        await userEvent.click(
          screen.getByRole('button', { name: 'ออกโดยไม่บันทึก' }),
        );

        expect(await screen.findByText('รายการ')).toBeDefined();
      });

      it('should have the browser ask before the site is left', () => {
        renderPage(<LeaveGuard isActive />);

        expect(reload()).toBe(true);
      });
    });
  });

  describe('it is saved while the question is open', () => {
    describe('event', () => {
      it('should go on, as nothing is lost anymore', async () => {
        const Page = () => {
          const [isActive, setActive] = useState(true);
          const handleClick = () => setActive(false);
          return (
            <>
              <LeaveGuard isActive={isActive} />
              <button type="button" onClick={handleClick}>
                บันทึก
              </button>
            </>
          );
        };
        const router = renderPage(<Page />);
        await leave(router);

        fireEvent.click(screen.getByText('บันทึก'));

        expect(await screen.findByText('รายการ')).toBeDefined();
      });
    });
  });

  describe('a draft spans several pages', () => {
    describe('event', () => {
      it.each([
        ['/edit', false],
        ['/edit/part', false],
        ['/edited', true],
        ['/list', true],
      ])(
        'should decide whether to ask on the way to %s',
        async (path, asks) => {
          const router = renderPage(<LeaveGuard isActive scope="/edit" />);

          await act(() => router.navigate(path));

          expect(screen.queryByRole('dialog') !== null).toBe(asks);
        },
      );
    });
  });

  describe('there is nothing to lose', () => {
    describe('event', () => {
      it('should let the page be left', async () => {
        await leave(renderPage(<LeaveGuard isActive={false} />));

        expect(await screen.findByText('รายการ')).toBeDefined();
      });

      it('should let the site be left', () => {
        renderPage(<LeaveGuard isActive={false} />);

        expect(reload()).toBe(false);
      });
    });
  });
});
