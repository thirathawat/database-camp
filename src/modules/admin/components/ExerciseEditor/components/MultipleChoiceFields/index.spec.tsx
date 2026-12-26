import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('<MultipleChoiceFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: MultipleChoiceFields } = await import('.');

  const exercise = {
    kind: ExerciseKind.MultipleChoice as const,
    options: [
      { id: 'a', text: 'Row', isCorrect: true },
      { id: 'b', text: 'Table', isCorrect: false },
    ],
  };
  const renderFields = () =>
    render(
      <MultipleChoiceFields
        path="exercise"
        value={exercise}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['options', 'options[1].text'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it('should report a change of an option', () => {
        renderFields();
        const field = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'ตัวเลือกที่ 2',
        });
        expect(field.name).toBe('exercise.options[1].text');

        fireEvent.change(field, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          options: [
            exercise.options[0],
            { id: 'b', text: 'ใหม่', isCorrect: false },
          ],
        });
      });

      it.each([
        [
          'เพิ่มตัวเลือก',
          {
            options: [
              ...exercise.options,
              {
                id: expect.stringMatching(/^[0-9a-f]{32}$/) as string,
                text: '',
                isCorrect: false,
              },
            ],
          },
        ],
        ['ลบตัวเลือกที่ 1', { options: [exercise.options[1]] }],
      ])('should report what "%s" does', async (name, change) => {
        renderFields();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });

      it('should report which options are right', async () => {
        renderFields();
        const boxes = screen.getAllByRole<HTMLInputElement>('checkbox', {
          name: 'คำตอบที่ถูก',
        });
        expect(boxes.map(({ checked }) => checked)).toEqual([true, false]);

        await userEvent.click(boxes[1] as HTMLElement);

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          options: [
            exercise.options[0],
            { id: 'b', text: 'Table', isCorrect: true },
          ],
        });
      });
    });
  });
});
