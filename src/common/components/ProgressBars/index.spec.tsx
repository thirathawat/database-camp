import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import styles from './styles.module.css';

describe('<ProgressBars />', async () => {
  const { default: ProgressBars } = await import('.');

  const filledBars = (container: HTMLElement) =>
    [...container.querySelectorAll('span span')].map((bar) =>
      bar.classList.contains(styles.filled ?? ''),
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show one bar for each step, filled for those done', () => {
        const { container } = render(
          <ProgressBars doneCount={1} totalCount={3} />,
        );

        expect(filledBars(container)).toEqual([true, false, false]);
      });

      it('should keep the class name and be hidden from screen readers', () => {
        const { container } = render(
          <ProgressBars doneCount={0} totalCount={2} className="extra" />,
        );

        const bars = container.firstElementChild;
        expect(bars?.classList).toContain('extra');
        expect(bars?.getAttribute('aria-hidden')).toBe('true');
      });
    });
  });
});
