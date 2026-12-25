import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<RegisterPage />', async () => {
  vi.doMock('./components/RegisterForm', () => ({
    default: () => <p>ฟอร์ม</p>,
  }));

  const { default: RegisterPage } = await import('.');

  const renderPage = (path: string) =>
    render(<RegisterPage />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      ),
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the form under its title with a note on passwords', () => {
        renderPage('/register');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'สมัครสมาชิก',
        );
        expect(screen.getByText('ฟอร์ม')).toBeDefined();
        expect(screen.getByText('ถ้าลืมรหัสผ่าน จะตั้งใหม่ไม่ได้')).toBeDefined();
      });

      it('should link to signing in and keep the destination', () => {
        renderPage('/register?destination=%2Fexams');

        expect(
          screen.getByRole('link', { name: 'เข้าสู่ระบบ' }).getAttribute('href'),
        ).toBe('/login?destination=%2Fexams');
      });
    });
  });
});
