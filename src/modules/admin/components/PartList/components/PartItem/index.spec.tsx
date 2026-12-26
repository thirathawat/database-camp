import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<PartItem />', async () => {
  const onRemoveSpy = vi.fn();

  const { default: PartItem } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it.each([true, false])(
        'should group its fields and name what the button removes when compact is %s',
        async (isCompact) => {
          render(
            <PartItem
              id="hints[0]"
              name="คำใบ้ที่ 1"
              isCompact={isCompact}
              index={2}
              onRemove={onRemoveSpy}
            >
              <input />
            </PartItem>,
          );
          expect(screen.getByRole('group', { name: 'คำใบ้ที่ 1' }).id).toBe(
            'hints[0]',
          );

          await userEvent.click(
            screen.getByRole('button', { name: 'ลบคำใบ้ที่ 1' }),
          );

          expect(onRemoveSpy).toHaveBeenCalledExactlyOnceWith(2);
        },
      );
    });
  });
});
