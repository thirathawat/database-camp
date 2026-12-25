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
      it('should show the form under its title with a note on passwords', () => {
        renderPage('/login');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'เข้าสู่ระบบ',
        );
        expect(screen.getByText('ฟอร์ม')).toBeDefined();
        expect(screen.getByText('ถ้าลืมรหัสผ่าน จะตั้งใหม่ไม่ได้')).toBeDefined();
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
