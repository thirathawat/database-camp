import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('<HintFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: HintFields } = await import('.');

  const hint = { id: 'noun', text: 'Look for a noun.', cost: 5 };
  const renderFields = () =>
    render(
      <HintFields
        part={hint}
        path="hints[0]"
        name="คำใบ้ที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['text', 'cost'])(
        'should name the field of %s by its path and show its problem',
        (field) => {
          renderFields();

          const path = `hints[0].${field}`;
          expect(document.getElementsByName(path)).toHaveLength(1);
          expect(screen.getByText(`ผิดที่ ${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['คำใบ้ที่ 1', 'Verb', { text: 'Verb' }],
        ['แต้มที่เสียเมื่อเปิด', '0', { cost: 0 }],
      ])('should report a change of "%s"', (name, text, change) => {
        renderFields();

        fireEvent.change(screen.getByRole('textbox', { name }), {
          target: { value: text },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...hint,
          ...change,
        });
      });
    });
  });
});
