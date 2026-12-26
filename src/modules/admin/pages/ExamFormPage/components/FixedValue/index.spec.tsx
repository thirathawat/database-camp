import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<FixedValue />', async () => {
  const { default: FixedValue } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the value and say why it stays', () => {
        render(
          <FixedValue label="หัวข้อ" reason="เคยเผยแพร่แล้ว">
            Design
          </FixedValue>,
        );

        expect(screen.getByRole('term').textContent).toBe('หัวข้อ');
        expect(screen.getByRole('definition').textContent).toBe('Design');
        expect(screen.getByRole('paragraph').textContent).toBe('เคยเผยแพร่แล้ว');
      });

      it('should show no reason when there is none', () => {
        render(<FixedValue label="ชนิด">ท้ายคอร์ส</FixedValue>);

        expect(screen.queryByRole('paragraph')).toBeNull();
      });
    });
  });
});
