import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ColumnDraft } from 'modules/admin/components/DiagramEditor/types';

describe('<ColumnFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: ColumnFields } = await import('.');

  const column: ColumnDraft = {
    id: 'a',
    name: 'course_id',
    isPrimaryKey: true,
    isForeignKey: false,
  };
  const renderFields = (
    given?: ColumnDraft['given'],
    { canGive = true } = {},
  ) =>
    render(
      <ColumnFields
        part={{ ...column, given }}
        path="columns[0]"
        name="คอลัมน์ที่ 1"
        canGive={canGive}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );
  const box = (name: string) =>
    screen.getByRole<HTMLInputElement>('checkbox', { name });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the keys and what is wrong with the name', () => {
        renderFields();

        expect(screen.getByText('ผิดที่ columns[0].name')).toBeDefined();
        expect(box('PK ของคอลัมน์ที่ 1').checked).toBe(true);
        expect(box('FK ของคอลัมน์ที่ 1').checked).toBe(false);
      });
    });

    describe('event', () => {
      it('should report another name', () => {
        renderFields();
        const field = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'คอลัมน์ที่ 1',
        });
        expect(field.name).toBe('columns[0].name');

        fireEvent.change(field, { target: { value: 'id' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...column,
          name: 'id',
        });
      });

      it('should report another key', async () => {
        renderFields();

        await userEvent.click(box('FK ของคอลัมน์ที่ 1'));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...column,
          isForeignKey: true,
        });
      });

      it('should give the column with its keys', async () => {
        renderFields();

        await userEvent.click(box('แสดงให้ผู้เรียน'));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...column,
          given: { name: 'course_id', isPrimaryKey: true, isForeignKey: false },
        });
      });
    });
  });

  describe('learners see the column', () => {
    describe('event', () => {
      it('should change the key they see, and no other', async () => {
        renderFields({
          name: 'course_id',
          isPrimaryKey: false,
          isForeignKey: false,
        });

        await userEvent.click(box('FK ของคอลัมน์ที่ 1'));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...column,
          isForeignKey: true,
          given: { name: 'course_id', isPrimaryKey: false, isForeignKey: true },
        });
      });

      it('should let them find it', async () => {
        renderFields({
          name: 'course_id',
          isPrimaryKey: true,
          isForeignKey: false,
        });
        expect(box('แสดงให้ผู้เรียน').checked).toBe(true);

        await userEvent.click(box('แสดงให้ผู้เรียน'));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(column);
      });
    });
  });

  describe('learners do not see the table', () => {
    describe('display', () => {
      it('should not offer to give the column', () => {
        renderFields(undefined, { canGive: false });

        expect(
          screen.queryByRole('checkbox', { name: 'แสดงให้ผู้เรียน' }),
        ).toBeNull();
      });
    });
  });
});
