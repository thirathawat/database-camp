import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<CheckboxField />', async () => {
  const onChangeSpy = vi.fn();

  const { default: CheckboxField } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it.each([true, false])(
        'should show %s and report the opposite when it is pressed',
        async (checked) => {
          render(
            <CheckboxField checked={checked} onChange={onChangeSpy}>
              คำตอบที่ถูก
            </CheckboxField>,
          );
          const box = screen.getByRole<HTMLInputElement>('checkbox', {
            name: 'คำตอบที่ถูก',
          });
          expect(box.checked).toBe(checked);

          await userEvent.click(box);

          expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(!checked);
        },
      );
    });
  });

  describe('it has a rule', () => {
    describe('display', () => {
      it('should describe the setting', () => {
        render(
          <CheckboxField checked={false} rule="มีผลทันที" onChange={onChangeSpy}>
            แสดงช่อง
          </CheckboxField>,
        );

        expect(
          screen.getByRole('checkbox', {
            name: 'แสดงช่อง',
            description: 'มีผลทันที',
          }),
        ).toBeDefined();
      });
    });
  });
});
