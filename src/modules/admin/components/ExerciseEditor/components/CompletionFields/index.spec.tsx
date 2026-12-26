import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('<CompletionFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: CompletionFields } = await import('.');

  const exercise = {
    kind: ExerciseKind.Completion as const,
    blanks: [{ id: 'a', before: 'A', text: 'row', after: 'is a tuple' }],
    decoys: ['key'],
  };
  const renderFields = () =>
    render(
      <CompletionFields
        path="exercise"
        value={exercise}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        'blanks',
        'blanks[0].before',
        'blanks[0].text',
        'decoys',
        'decoys[0]',
      ])('should show what is wrong with %s', (path) => {
        renderFields();

        expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
      });
    });

    describe('event', () => {
      it.each([
        [
          'ข้อความก่อนช่องว่าง',
          'blanks[0].before',
          { blanks: [{ ...exercise.blanks[0], before: 'ใหม่' }] },
        ],
        [
          'คำตอบ',
          'blanks[0].text',
          { blanks: [{ ...exercise.blanks[0], text: 'ใหม่' }] },
        ],
        [
          'ข้อความหลังช่องว่าง (ไม่บังคับ)',
          'blanks[0].after',
          { blanks: [{ ...exercise.blanks[0], after: 'ใหม่' }] },
        ],
        ['ตัวหลอกที่ 1', 'decoys[0]', { decoys: ['ใหม่'] }],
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
        [
          'เพิ่มช่องว่าง',
          {
            blanks: [
              ...exercise.blanks,
              {
                id: expect.stringMatching(/^[0-9a-f]{32}$/) as string,
                before: '',
                text: '',
                after: '',
              },
            ],
          },
        ],
        ['ลบช่องว่างที่ 1', { blanks: [] }],
        ['เพิ่มตัวหลอก', { decoys: ['key', ''] }],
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
