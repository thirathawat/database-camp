import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Determinant from '.';

const onChangeSpy = vi.fn();

describe('<Determinant />', () => {
  describe('added by the learner', () => {
    describe('event', () => {
      it('should report its new text and its removal', async () => {
        const user = userEvent.setup();
        render(
          <Determinant
            id="q1"
            dependency={0}
            determinant={1}
            text=""
            isGiven={false}
            isRemovable
            options={['name']}
            onChange={onChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', {
            name: 'dependency ที่ 1, ตัวกำหนดที่ 2',
          }),
          'name',
        );
        await user.click(
          screen.getByRole('button', {
            name: 'ลบตัวกำหนดที่ 2 ของ dependency ที่ 1',
          }),
        );

        const place = { dependency: 0, determinant: 1 };
        expect(onChangeSpy.mock.calls).toEqual([
          [{ type: 'changeDeterminant', ...place, text: 'name' }],
          [{ type: 'removeDeterminant', ...place }],
        ]);
      });
    });
  });

  describe('given by the exercise', () => {
    describe('display', () => {
      it('should be written out without controls', () => {
        const { container } = render(
          <Determinant
            id="q1"
            dependency={0}
            determinant={0}
            text="guest_id"
            isGiven
            isRemovable={false}
            options={[]}
            onChange={onChangeSpy}
          />,
        );

        expect(container.textContent).toBe('guest_id');
        expect(screen.queryByRole('combobox')).toBeNull();
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });
});
