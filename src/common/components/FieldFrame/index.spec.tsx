import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<FieldFrame />', async () => {
  const { default: FieldFrame } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name and describe the control by its label and rule', () => {
        render(
          <FieldFrame label="เรื่องราว" rule="ใช้ Markdown ได้">
            {(control) => <textarea {...control} />}
          </FieldFrame>,
        );

        const control = screen.getByRole('textbox', {
          name: 'เรื่องราว',
          description: 'ใช้ Markdown ได้',
        });
        expect(control.getAttribute('aria-invalid')).toBeNull();
      });
    });
  });

  describe('value has an error', () => {
    describe('display', () => {
      it('should mark the control and describe it by the error', () => {
        render(
          <FieldFrame label="เรื่องราว" errorMessage="กรอกเรื่องราว">
            {(control) => <textarea {...control} />}
          </FieldFrame>,
        );

        const control = screen.getByRole('textbox', {
          description: 'กรอกเรื่องราว',
        });
        expect(control.getAttribute('aria-invalid')).toBe('true');
      });
    });
  });
});
