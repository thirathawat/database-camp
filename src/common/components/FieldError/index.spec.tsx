import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<FieldError />', async () => {
  const { default: FieldError } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should describe the control that refers to it', () => {
        render(
          <>
            <button type="button" aria-describedby="error">
              เพิ่ม
            </button>
            <FieldError id="error">เพิ่มอย่างน้อยหนึ่งข้อ</FieldError>
          </>,
        );

        expect(
          screen.getByRole('button', { description: 'เพิ่มอย่างน้อยหนึ่งข้อ' }),
        ).toBeDefined();
      });
    });
  });
});
