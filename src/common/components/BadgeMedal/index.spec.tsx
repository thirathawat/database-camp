import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<BadgeMedal />', async () => {
  const { default: BadgeMedal } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should draw a medal that screen readers pass over', () => {
        const { container } = render(<BadgeMedal />);

        expect(
          container.querySelector('svg')?.getAttribute('aria-hidden'),
        ).toBe('true');
        expect(container.textContent).toBe('');
      });
    });
  });
});
