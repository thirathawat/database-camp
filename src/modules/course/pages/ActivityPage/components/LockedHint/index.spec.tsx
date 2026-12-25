import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<LockedHint />', async () => {
  const { default: LockedHint } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name its cost and the hint to open first', () => {
        const { container } = render(<LockedHint number={3} cost={20} />);

        expect(screen.getByRole('heading', { name: 'คำใบ้ที่ 3' })).toBeDefined();
        expect(container.textContent).toContain('ใช้ 20 แต้ม ต้องเปิดคำใบ้ที่ 2 ก่อน');
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });

  describe('hint is free', () => {
    describe('display', () => {
      it('should name no cost', () => {
        const { container } = render(<LockedHint number={2} cost={0} />);

        expect(container.textContent).toContain('ต้องเปิดคำใบ้ที่ 1 ก่อน');
        expect(container.textContent).not.toContain('แต้ม');
      });
    });
  });
});
