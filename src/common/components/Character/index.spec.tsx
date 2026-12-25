import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<Character />', async () => {
  const { default: Character } = await import('.');

  const drawing = (container: HTMLElement) => container.querySelector('svg');

  describe.each`
    mood       | mouth
    ${'smile'} | ${'path[d="M50 74q10 10 20 0"]'}
    ${'think'} | ${'circle[cy="77"]'}
  `('mood = $mood', ({ mood, mouth }) => {
    describe('display', () => {
      it('should be a drawing with that face, hidden from screen readers', () => {
        const { container } = render(<Character mood={mood} />);

        expect(drawing(container)?.getAttribute('aria-hidden')).toBe('true');
        expect(container.querySelector(mouth)).not.toBeNull();
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the drawing', () => {
        const { container } = render(
          <Character mood="smile" className="extra" />,
        );

        expect(drawing(container)?.classList).toContain('extra');
      });
    });
  });
});
