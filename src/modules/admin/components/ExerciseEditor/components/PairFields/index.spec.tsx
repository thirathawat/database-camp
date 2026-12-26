import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('<PairFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: PairFields } = await import('.');

  const part = { left: 'Row', right: 'Tuple' };
  const renderFields = () =>
    render(
      <PairFields
        part={part}
        path="pairs[0]"
        name="คู่ที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['left', 'right'])(
        'should show what is wrong with %s',
        (field) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ pairs[0].${field}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ข้อความ', 'left', { left: 'ใหม่' }],
        ['คำที่คู่กัน', 'right', { right: 'ใหม่' }],
      ])('should report a change of "%s"', (name, field, change) => {
        renderFields();
        const box = screen.getByRole<HTMLInputElement>('textbox', { name });
        expect(box.name).toBe(`pairs[0].${field}`);

        fireEvent.change(box, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          ...change,
        });
      });
    });
  });
});
