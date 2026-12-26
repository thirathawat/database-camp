import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<ChangeProblem />', async () => {
  const { default: ChangeProblem } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should announce what it holds and hide its icon', () => {
        render(<ChangeProblem>ระบบไม่รับข้อมูลนี้</ChangeProblem>);

        const problem = screen.getByRole('alert');
        expect(problem.textContent).toBe('ระบบไม่รับข้อมูลนี้');
        expect(problem.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
          'true',
        );
      });
    });
  });
});
