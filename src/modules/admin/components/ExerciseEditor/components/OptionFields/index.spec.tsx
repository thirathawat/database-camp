import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<OptionFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: OptionFields } = await import('.');

  const part = { id: 'a', text: 'Row', isCorrect: true };
  const renderFields = () =>
    render(
      <OptionFields
        part={part}
        path="options[0]"
        name="ตัวเลือกที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show what is wrong with the text', () => {
        renderFields();

        expect(screen.getByText('ผิดที่ options[0].text')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should report a change of the text', () => {
        renderFields();
        const box = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'ตัวเลือกที่ 1',
        });
        expect(box.name).toBe('options[0].text');

        fireEvent.change(box, { target: { value: 'ใหม่' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          text: 'ใหม่',
        });
      });

      it('should report whether it is right', async () => {
        renderFields();
        const box = screen.getByRole<HTMLInputElement>('checkbox', {
          name: 'คำตอบที่ถูก',
        });
        expect(box.checked).toBe(true);

        await userEvent.click(box);

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...part,
          isCorrect: false,
        });
      });
    });
  });
});
