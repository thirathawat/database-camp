import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('<MatchingFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: MatchingFields } = await import('.');

  const exercise = {
    kind: ExerciseKind.Matching as const,
    pairs: [{ left: 'Row', right: 'Tuple' }],
    decoys: ['Key'],
  };
  const renderFields = () =>
    render(
      <MatchingFields
        path="exercise"
        value={exercise}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        'pairs',
        'pairs[0].left',
        'pairs[0].right',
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
          'ข้อความ',
          'pairs[0].left',
          { pairs: [{ left: 'ใหม่', right: 'Tuple' }] },
        ],
        [
          'คำที่คู่กัน',
          'pairs[0].right',
          { pairs: [{ left: 'Row', right: 'ใหม่' }] },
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
        ['เพิ่มคู่', { pairs: [...exercise.pairs, { left: '', right: '' }] }],
        ['ลบคู่ที่ 1', { pairs: [] }],
        ['เพิ่มตัวหลอก', { decoys: ['Key', ''] }],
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
