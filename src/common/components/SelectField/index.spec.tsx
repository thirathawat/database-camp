import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<SelectField />', async () => {
  const onChangeSpy = vi.fn();

  const { default: SelectField } = await import('.');

  const renderField = (errorMessage?: string) =>
    render(
      <SelectField
        label="หัวข้อ"
        name="topicId"
        rule="บทเรียนอยู่ในหัวข้อเดียว"
        errorMessage={errorMessage}
        value="a"
        onChange={onChangeSpy}
      >
        <option value="a">Design</option>
        <option value="b">Keys</option>
      </SelectField>,
    );
  const list = () =>
    screen.getByRole<HTMLSelectElement>('combobox', { name: 'หัวข้อ' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should label the list and say what to choose', () => {
        renderField();

        expect(list().value).toBe('a');
        expect(list().name).toBe('topicId');
        expect(screen.getByText('บทเรียนอยู่ในหัวข้อเดียว')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should report a choice', async () => {
        renderField();

        await userEvent.selectOptions(list(), 'Keys');

        expect(onChangeSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('something is wrong with it', () => {
    describe('display', () => {
      it('should say so beside the list', () => {
        renderField('เลือกหัวข้อ');

        expect(screen.getByText('เลือกหัวข้อ')).toBeDefined();
        expect(list().getAttribute('aria-invalid')).toBe('true');
      });
    });
  });
});
