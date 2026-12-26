import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<EditedExerciseNotice />', async () => {
  const { default: EditedExerciseNotice } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should wait with an empty region', () => {
        render(<EditedExerciseNotice isShown={false} />);

        expect(screen.getByRole('status').textContent).toBe('');
        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('there is something to say', () => {
    describe('display', () => {
      it('should say it in the same region and take the focus', () => {
        const { rerender } = render(<EditedExerciseNotice isShown={false} />);
        const region = screen.getByRole('status');

        rerender(<EditedExerciseNotice isShown />);

        expect(screen.getByRole('status')).toBe(region);
        expect(region.textContent).toContain(
          'แบบฝึกหัดนี้ถูกแก้ไข คำตอบครั้งนี้จึงไม่ถูกนับ',
        );
        expect(region.contains(document.activeElement)).toBe(true);
      });

      it('should take the focus only as it arrives', () => {
        const { rerender } = render(<EditedExerciseNotice isShown />);
        (document.activeElement as HTMLElement).blur();

        rerender(<EditedExerciseNotice isShown />);

        expect(document.activeElement).toBe(document.body);
      });
    });
  });
});
