import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ColumnRow from '.';

const onChangeSpy = vi.fn();
const column = { name: 'guest_id', isPrimaryKey: false, isForeignKey: false };

describe('<ColumnRow />', () => {
  describe('added column', () => {
    describe('event', () => {
      it('should report a mark, a new name and its removal', async () => {
        const user = userEvent.setup();
        render(
          <ColumnRow
            id="row"
            tableLabel="stay"
            place={{ table: 0, column: 1 }}
            column={column}
            options={['guest_id', 'name']}
            isRemovable
            onChange={onChangeSpy}
          />,
        );

        await user.click(
          screen.getByRole('checkbox', {
            name: 'stay, คอลัมน์ guest_id, Foreign key',
          }),
        );
        await user.selectOptions(
          screen.getByRole('combobox', { name: 'stay, ชื่อคอลัมน์ที่ 2' }),
          'name',
        );
        await user.click(
          screen.getByRole('button', { name: 'ลบคอลัมน์ guest_id ของ stay' }),
        );

        const change = { type: 'changeColumn', table: 0, column: 1 };
        expect(onChangeSpy.mock.calls).toEqual([
          [{ ...change, value: { ...column, isForeignKey: true } }],
          [{ ...change, value: { ...column, name: 'name' } }],
          [{ type: 'removeColumn', table: 0, column: 1 }],
        ]);
      });
    });
  });
});
