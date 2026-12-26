import { act, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, vi } from 'vitest';

describe('<ResetPasswordPage />', async () => {
  // NOTE: What it opened with stays only as long as the form does.
  vi.doMock('./components/ResetPasswordForm', () => ({
    default: function Form({ token }: { token: string }) {
      const [openedWith] = useState(token);
      return (
        <p>
          ฟอร์มของ {token} เปิดด้วย {openedWith}
        </p>
      );
    },
  }));

  const { default: ResetPasswordPage } = await import('.');

  const renderPage = (address: string) => {
    const router = createMemoryRouter(
      [{ path: '/reset-password', element: <ResetPasswordPage /> }],
      { initialEntries: [address] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  const form = () => screen.queryByText(/^ฟอร์มของ/)?.textContent;

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the form for the token of the address under its title', () => {
        renderPage('/reset-password#TOKEN-1');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ตั้งรหัสผ่านใหม่',
        );
        expect(form()).toBe('ฟอร์มของ TOKEN-1 เปิดด้วย TOKEN-1');
      });
    });

    describe('event', () => {
      it('should start a new form when only the token changes', async () => {
        const router = renderPage('/reset-password#TOKEN-1');

        await act(() => router.navigate('/reset-password#TOKEN-2'));

        expect(form()).toBe('ฟอร์มของ TOKEN-2 เปิดด้วย TOKEN-2');
      });
    });
  });

  describe.each`
    address
    ${'/reset-password'}
    ${'/reset-password#'}
  `('address is $address, without a token', ({ address }) => {
    describe('display', () => {
      it('should say that the link is not complete, without a form', () => {
        renderPage(address);

        expect(
          screen.getByText(
            'ลิงก์นี้ไม่ครบ เปิดลิงก์ที่ได้มาทั้งลิงก์อีกครั้ง หรือขอลิงก์ใหม่จากผู้ดูแลเว็บไซต์',
          ),
        ).toBeDefined();
        expect(form()).toBeUndefined();
      });
    });
  });
});
