import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { HintItemProps } from './types';

describe('<HintItem />', async () => {
  const { default: HintItem } = await import('.');

  const hint = { id: 'second', cost: 20 };
  const onOpenSpy = vi.fn();

  const renderItem = (props: Partial<HintItemProps> = {}) =>
    render(
      <ul>
        <HintItem
          hint={hint}
          number={2}
          points={30}
          isNew={false}
          isNext
          onOpen={onOpenSpy}
          {...props}
        />
      </ul>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the next closed hint', () => {
        renderItem();

        expect(screen.getByRole('listitem')).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'เปิดคำใบ้ที่ 2' }),
        ).toBeDefined();
      });
    });
  });

  describe('learner agrees to open it', () => {
    describe('event', () => {
      it('should name the hint to open', async () => {
        const user = userEvent.setup();
        renderItem();

        await user.click(screen.getByRole('button', { name: 'เปิดคำใบ้ที่ 2' }));
        await user.click(
          screen.getByRole('button', { name: 'ใช้ 20 แต้มเปิดคำใบ้' }),
        );

        expect(onOpenSpy).toHaveBeenCalledExactlyOnceWith(hint);
      });
    });
  });

  describe('hint has its text', () => {
    describe('display', () => {
      it('should show the text', () => {
        renderItem({ text: 'ดูคำนาม' });

        expect(screen.getByRole('listitem').textContent).toContain('ดูคำนาม');
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });

  describe('hint was open before this visit', () => {
    describe('display', () => {
      it('should leave the focus where it is', () => {
        renderItem({ text: 'ดูคำนาม' });

        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('hint was opened during this visit', () => {
    describe('display', () => {
      it('should go to its text', () => {
        renderItem({ text: 'ดูคำนาม', isNew: true });

        expect(document.activeElement?.textContent).toContain('ดูคำนาม');
      });
    });
  });

  describe('an earlier hint is closed', () => {
    describe('display', () => {
      it('should show it locked', () => {
        renderItem({ isNext: false });

        expect(screen.getByRole('listitem').textContent).toContain(
          'ต้องเปิดคำใบ้ที่ 1 ก่อน',
        );
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });
});
