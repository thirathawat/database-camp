import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<PublicationStatus />', async () => {
  const { default: PublicationStatus } = await import('.');

  describe.each([
    [true, 'เผยแพร่แล้ว'],
    [false, 'แบบร่าง'],
  ])('isPublished = %s', (isPublished, text) => {
    describe('display', () => {
      it('should say whether learners can see it', () => {
        render(<PublicationStatus isPublished={isPublished} />);

        expect(screen.getByText(text)).toBeDefined();
      });
    });
  });
});
