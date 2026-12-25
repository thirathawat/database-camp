import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

describe('<StoryDialogButton />', async () => {
  const { default: StoryDialogButton } = await import('.');

  const button = () => screen.getByRole('button', { name: 'ดูเรื่องราวอีกครั้ง' });

  describe('normal behavior', () => {
    describe('event', () => {
      it('should open the story in a dialog and give back the focus', async () => {
        const user = userEvent.setup();
        render(<StoryDialogButton story="โรงแรมริมทะเล" />);
        expect(screen.queryByRole('dialog')).toBeNull();

        await user.click(button());

        expect(
          screen.getByRole('dialog', { name: 'เรื่องราว' }).textContent,
        ).toContain('โรงแรมริมทะเล');

        await user.click(screen.getByRole('button', { name: 'ปิด' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.activeElement).toBe(button());
      });
    });
  });
});
