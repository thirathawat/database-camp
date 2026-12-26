import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<TermFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TermFields } = await import('.');

  const term = { text: 'id', isGiven: false };
  const renderFields = () =>
    render(
      <TermFields
        part={term}
        path="dependent"
        name="คอลัมน์ที่ถูกกำหนด"
        givenLabel="แสดงคอลัมน์นี้ให้ผู้เรียน"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('event', () => {
      it('should report another text and show what is wrong with it', () => {
        renderFields();
        const field = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'คอลัมน์ที่ถูกกำหนด',
          description: 'ผิดที่ dependent.text',
        });
        expect(field.name).toBe('dependent.text');

        fireEvent.change(field, { target: { value: 'name' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...term,
          text: 'name',
        });
      });

      it('should report that learners see it', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('checkbox', { name: 'แสดงคอลัมน์นี้ให้ผู้เรียน' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...term,
          isGiven: true,
        });
      });
    });
  });
});
