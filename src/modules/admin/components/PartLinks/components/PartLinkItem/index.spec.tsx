import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<PartLinkItem />', async () => {
  const onMoveSpy = vi.fn();

  const { default: PartLinkItem } = await import('.');

  const part = { id: 'a', title: 'คีย์', detail: 'จับคู่', to: '/parts/a' };
  const renderItem = (index: number, isLast: boolean) =>
    render(
      <PartLinkItem
        part={part}
        index={index}
        isLast={isLast}
        name="กิจกรรมที่ 2"
        onMove={onMoveSpy}
      />,
      { wrapper: MemoryRouter },
    );

  describe('normal behavior', () => {
    describe('event', () => {
      it.each([
        ['เลื่อนกิจกรรมที่ 2 ขึ้น', 0],
        ['เลื่อนกิจกรรมที่ 2 ลง', 2],
      ])('should tell where "%s" puts the part', async (name, to) => {
        renderItem(1, false);

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onMoveSpy).toHaveBeenCalledExactlyOnceWith(part, 1, to);
      });
    });
  });

  describe('part is the only one', () => {
    describe('display', () => {
      it('should offer no move', () => {
        renderItem(0, true);

        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });
});
