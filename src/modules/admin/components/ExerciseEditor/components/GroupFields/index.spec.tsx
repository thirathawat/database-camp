import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<GroupFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: GroupFields } = await import('.');

  const part = { name: 'Keys', items: ['Primary'] };
  const renderFields = () =>
    render(
      <GroupFields
        part={part}
        path="groups[0]"
        name="กลุ่มที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['name', 'items[0]'])(
        'should show what is wrong with %s',
        (field) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ groups[0].${field}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it('should report a change of the name', () => {
        renderFields();
        const box = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'ชื่อกลุ่มที่ 1',
        });
        expect(box.name).toBe('groups[0].name');

        fireEvent.change(box, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          name: 'ใหม่',
        });
      });

      it('should report a change of an item', () => {
        renderFields();

        fireEvent.change(screen.getByRole('textbox', { name: 'รายการที่ 1' }), {
          target: { value: 'ใหม่' },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          items: ['ใหม่'],
        });
      });

      it('should add an item', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มรายการในกลุ่มที่ 1' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          items: ['Primary', ''],
        });
      });
    });
  });
});
