import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<NextStepScene />', async () => {
  const { default: NextStepScene } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be hidden from screen readers where the parent places it', () => {
        const { container } = render(<NextStepScene className="placed" />);

        const scene = container.firstElementChild;
        expect(scene?.getAttribute('aria-hidden')).toBe('true');
        expect(scene?.className).toContain('placed');
        expect(scene?.querySelectorAll('svg')).toHaveLength(2);
      });
    });
  });
});
