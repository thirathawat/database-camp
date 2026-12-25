import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TableCard from '.';

const onChangeSpy = vi.fn();
const table = { name: '', columns: [] };
const options = { tables: ['guest'], columns: [] };

describe('<TableCard />', () => {
  describe('added table', () => {
    describe('event', () => {
      it('should report its name, a new column and its removal', async () => {
        const user = userEvent.setup();
        render(
          <TableCard
            id="q1"
            index={1}
            table={table}
            options={options}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'ชื่อตารางที่ 2' }),
          'guest',
        );
        await user.click(
          screen.getByRole('button', { name: 'เพิ่มคอลัมน์ใน ตารางที่ 2' }),
        );
        await user.click(screen.getByRole('button', { name: 'ลบตารางที่ 2' }));

        expect(onChangeSpy.mock.calls).toEqual([
          [{ type: 'renameTable', table: 1, name: 'guest' }],
          [{ type: 'addColumn', table: 1 }],
          [{ type: 'removeTable', table: 1 }],
        ]);
      });
    });
  });

  describe('gaps are shown', () => {
    describe('display', () => {
      it('should not add or remove anything', () => {
        render(
          <TableCard
            id="q1"
            index={0}
            table={table}
            given={table}
            options={options}
            canAddParts={false}
            onChange={onChangeSpy}
          />,
        );

        expect(screen.queryAllByRole('button')).toEqual([]);
      });
    });
  });
});
