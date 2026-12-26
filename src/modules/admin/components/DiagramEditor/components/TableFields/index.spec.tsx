import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { TableDraft } from 'modules/admin/components/DiagramEditor/types';

describe('<TableFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TableFields } = await import('.');

  const column = {
    id: 'b',
    name: 'id',
    isPrimaryKey: true,
    isForeignKey: false,
  };
  const table: TableDraft = {
    id: 'a',
    name: 'course',
    columns: [column],
    given: { name: 'course', columns: [] },
  };
  const renderFields = (part = table, { canGive = true } = {}) =>
    render(
      <TableFields
        part={part}
        path="tables[0]"
        name="ตารางที่ 1"
        canGive={canGive}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['name', 'columns', 'columns[0].name'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ tables[0].${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ชื่อของตารางที่ 1', { name: 'ใหม่' }],
        ['คอลัมน์ที่ 1', { columns: [{ ...column, name: 'ใหม่' }] }],
      ])('should report a change of "%s"', (name, change) => {
        renderFields();

        fireEvent.change(screen.getByRole('textbox', { name }), {
          target: { value: 'ใหม่' },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...table,
          ...change,
        });
      });

      it('should add a column to it', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มคอลัมน์ในตารางที่ 1' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...table,
          columns: [column, expect.objectContaining({ name: '' })],
        });
      });

      it('should let learners find it', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('checkbox', { name: 'แสดงตารางนี้ให้ผู้เรียน' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...table,
          given: undefined,
        });
      });
    });
  });

  describe('it is not given', () => {
    describe('event', () => {
      it('should let learners see it', async () => {
        renderFields({ ...table, given: undefined });

        await userEvent.click(
          screen.getByRole('checkbox', { name: 'แสดงตารางนี้ให้ผู้เรียน' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(table);
      });
    });

    describe('display', () => {
      it('should not offer to give its columns', () => {
        renderFields({ ...table, given: undefined });

        expect(
          screen.queryByRole('checkbox', { name: 'แสดงให้ผู้เรียน' }),
        ).toBeNull();
      });
    });
  });

  describe('no part can be given', () => {
    describe('display', () => {
      it('should not offer to give it', () => {
        renderFields({ ...table, given: undefined }, { canGive: false });

        expect(screen.queryByRole('checkbox', { name: /แสดง/ })).toBeNull();
      });
    });
  });
});
