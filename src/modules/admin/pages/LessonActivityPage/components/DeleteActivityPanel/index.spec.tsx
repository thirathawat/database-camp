import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<DeleteActivityPanel />', async () => {
  const onDeleteSpy = vi.fn();

  const { default: DeleteActivityPanel } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it('should ask, say when it counts and delete once', async () => {
        render(<DeleteActivityPanel title="" onDelete={onDeleteSpy} />);
        await userEvent.click(screen.getByRole('button', { name: 'ลบกิจกรรม' }));
        expect(
          screen.getByRole('dialog', {
            name: 'ลบกิจกรรม “กิจกรรมที่ยังไม่มีชื่อ” ไหม',
          }).textContent,
        ).toContain('กิจกรรมหายจากบทเรียนเมื่อบันทึกบทเรียน');
        expect(onDeleteSpy).not.toHaveBeenCalled();

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบจากบทเรียน' }),
        );

        expect(onDeleteSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
