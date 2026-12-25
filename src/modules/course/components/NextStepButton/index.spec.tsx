import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<NextStepButton />', async () => {
  const { default: NextStepButton } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the next step as the orange button', () => {
        render(
          <MemoryRouter>
            <NextStepButton to="/lessons/hotel">เริ่มบทเรียน</NextStepButton>
          </MemoryRouter>,
        );

        const link = screen.getByRole('link', { name: 'เริ่มบทเรียน' });
        expect(link.getAttribute('href')).toBe('/lessons/hotel');
        expect(link.className).toContain('nextStep');
      });
    });
  });
});
