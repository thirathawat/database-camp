import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('<GroupingFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: GroupingFields } = await import('.');

  const exercise = {
    kind: ExerciseKind.Grouping as const,
    groups: [
      { name: 'Keys', items: ['Primary'] },
      { name: 'Rows', items: [] as string[] },
    ],
  };
  const renderFields = () =>
    render(
      <GroupingFields
        path="exercise"
        value={exercise}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['groups', 'groups[0].name', 'groups[0].items[0]'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        [
          'ชื่อกลุ่มที่ 1',
          'groups[0].name',
          {
            groups: [{ name: 'ใหม่', items: ['Primary'] }, exercise.groups[1]],
          },
        ],
        [
          'รายการที่ 1',
          'groups[0].items[0]',
          { groups: [{ name: 'Keys', items: ['ใหม่'] }, exercise.groups[1]] },
        ],
      ])('should report a change of "%s"', (name, path, change) => {
        renderFields();
        const field = screen.getByRole<HTMLInputElement>('textbox', { name });
        expect(field.name).toBe(`exercise.${path}`);

        fireEvent.change(field, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });

      it.each([
        ['เพิ่มกลุ่ม', { groups: [...exercise.groups, { name: '', items: [''] }] }],
        ['ลบกลุ่มที่ 2', { groups: [exercise.groups[0]] }],
        [
          'เพิ่มรายการในกลุ่มที่ 2',
          { groups: [exercise.groups[0], { name: 'Rows', items: [''] }] },
        ],
      ])('should report what "%s" does', async (name, change) => {
        renderFields();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });
    });
  });
});
