import { render, screen } from '@testing-library/react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

describe('<InvalidResetLinkNotice />', async () => {
  vi.doMock(
    'modules/account/pages/ResetPasswordPage/components/WayToSignIn',
    () => ({ default: () => <p>ทางเข้าสู่ระบบ</p> }),
  );

  const { default: InvalidResetLinkNotice } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say what became of the link and what to do, and go there', () => {
        render(<InvalidResetLinkNotice />);

        const report = screen.getByRole('alert');
        expect([...report.children].map((line) => line.textContent)).toEqual([
          'ลิงก์นี้ใช้ไม่ได้ อาจใช้ไปแล้วหรือหมดอายุ ขอลิงก์ใหม่จากผู้ดูแลเว็บไซต์',
          'ถ้าเพิ่งตั้งรหัสผ่านใหม่ด้วยลิงก์นี้ ลองเข้าสู่ระบบด้วยรหัสผ่านใหม่ก่อน',
        ]);
        expect(document.activeElement).toBe(report);
      });

      it('should leave the focus with a person who moved on', () => {
        const elsewhere = document.body.appendChild(
          document.createElement('button'),
        );
        onTestFinished(() => elsewhere.remove());
        elsewhere.focus();

        render(<InvalidResetLinkNotice />);

        expect(document.activeElement).toBe(elsewhere);
      });

      it('should show the way to sign in after what it says', () => {
        render(<InvalidResetLinkNotice />);

        expect(screen.getByRole('alert').nextSibling?.textContent).toBe(
          'ทางเข้าสู่ระบบ',
        );
      });
    });
  });
});
