import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import fieldStyles from 'common/styles/field.module.css';

describe('<TextArea />', async () => {
  const changeSpy = vi.fn();
  const { default: TextArea } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be a box of several lines with its label and rule', () => {
        render(
          <TextArea
            className="extra"
            label="เรื่องราว"
            rule="ใช้ Markdown ได้"
            rows={4}
          />,
        );

        const box = screen.getByRole<HTMLTextAreaElement>('textbox', {
          name: 'เรื่องราว',
          description: 'ใช้ Markdown ได้',
        });
        expect(box.tagName).toBe('TEXTAREA');
        expect(box.rows).toBe(4);
        expect(box.classList).toContain(fieldStyles.control);
        expect(box.parentElement?.classList).toContain('extra');
      });
    });

    describe('event', () => {
      it('should call onChange() with a text of several lines', async () => {
        render(<TextArea label="เรื่องราว" onChange={changeSpy} />);

        await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b');

        expect(changeSpy).toHaveBeenCalledTimes(3);
        expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe(
          'a\nb',
        );
      });
    });
  });

  describe('value has an error', () => {
    describe('display', () => {
      it('should be marked and described by it', () => {
        render(<TextArea label="เรื่องราว" errorMessage="กรอกเรื่องราว" />);

        const box = screen.getByRole('textbox', {
          description: 'กรอกเรื่องราว',
        });
        expect(box.getAttribute('aria-invalid')).toBe('true');
      });
    });
  });
});
