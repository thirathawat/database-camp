import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('<BlankFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: BlankFields } = await import('.');

  const part = { id: 'a', before: 'A', text: 'row', after: 'is a tuple' };
  const renderFields = () =>
    render(
      <BlankFields
        part={part}
        path="blanks[0]"
        name="ช่องว่างที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['before', 'text'])(
        'should show what is wrong with %s',
        (field) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ blanks[0].${field}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ข้อความก่อนช่องว่าง', 'before', { before: 'ใหม่' }],
        ['คำตอบ', 'text', { text: 'ใหม่' }],
        ['ข้อความหลังช่องว่าง (ไม่บังคับ)', 'after', { after: 'ใหม่' }],
      ])('should report a change of "%s"', (name, field, change) => {
        renderFields();
        const box = screen.getByRole<HTMLInputElement>('textbox', { name });
        expect(box.name).toBe(`blanks[0].${field}`);

        fireEvent.change(box, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          ...change,
        });
      });
    });
  });
});
