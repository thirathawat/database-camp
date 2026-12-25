import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<AccountFrame />', async () => {
  const { default: AccountFrame } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should put its title above a panel with its children', () => {
        render(
          <AccountFrame title="สมัครสมาชิก">
            <p>ช่องกรอก</p>
          </AccountFrame>,
        );

        const title = screen.getByRole('heading', { level: 1 });
        expect(title.textContent).toBe('สมัครสมาชิก');
        const content = screen.getByText('ช่องกรอก');
        expect(content.closest('section')).not.toBeNull();
        expect(title.closest('section')).toBeNull();
      });
    });
  });
});
