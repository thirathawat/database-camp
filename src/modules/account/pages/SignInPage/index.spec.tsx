import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<SignInPage />', async () => {
  vi.doMock('./components/SignInForm', () => ({
    default: () => <p>ฟอร์ม</p>,
  }));

  const { default: SignInPage } = await import('.');

  const renderPage = (path: string) =>
    render(<SignInPage />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      ),
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the form under its title and say what to do about a lost password', () => {
        renderPage('/login');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'เข้าสู่ระบบ',
        );
        expect(screen.getByText('ฟอร์ม')).toBeDefined();
        expect(
          screen.getByText('ถ้าลืมรหัสผ่าน ติดต่อผู้ดูแลเว็บไซต์เพื่อขอลิงก์ตั้งรหัสผ่านใหม่'),
        ).toBeDefined();
      });

      it('should link to registering and keep the destination', () => {
        renderPage('/login?destination=%2Fexams');

        expect(
          screen.getByRole('link', { name: 'สมัครสมาชิก' }).getAttribute('href'),
        ).toBe('/register?destination=%2Fexams');
      });
    });
  });
});
