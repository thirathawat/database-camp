import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<StepLink />', async () => {
  const { default: StepLink } = await import('.');

  const renderStep = (isCurrent: boolean) =>
    render(
      <MemoryRouter>
        <StepLink
          to="/lessons/hotel"
          isCurrent={isCurrent}
          marker={<span>1</span>}
        >
          อ่านบทเรียน
        </StepLink>
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the step', () => {
        renderStep(false);

        const link = screen.getByRole('link');
        expect(link.getAttribute('href')).toBe('/lessons/hotel');
        expect(link.hasAttribute('aria-current')).toBe(false);
      });
    });
  });

  describe('step is the current one', () => {
    describe('display', () => {
      it('should be heard as current', () => {
        renderStep(true);

        expect(screen.getByRole('link').getAttribute('aria-current')).toBe(
          'step',
        );
      });
    });
  });
});
