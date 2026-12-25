import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<NextStepLink />', async () => {
  const { default: NextStepLink } = await import('.');

  const renderLink = (title?: string) =>
    render(
      <MemoryRouter>
        <NextStepLink label="ทำแบบทดสอบ" path="/exams/design" title={title} />
      </MemoryRouter>,
    );

  const link = () => screen.getByRole('link', { name: 'ทำแบบทดสอบ' });

  describe('step has a title', () => {
    describe('display', () => {
      it('should lead there and say what it is', () => {
        renderLink('ท้ายหัวข้อ');

        expect(link().getAttribute('href')).toBe('/exams/design');
        expect(
          document.getElementById(link().getAttribute('aria-describedby') ?? '')
            ?.textContent,
        ).toBe('ขั้นต่อไป: ท้ายหัวข้อ');
      });
    });
  });

  describe('step has no title', () => {
    describe('display', () => {
      it('should describe the button with nothing', () => {
        const { container } = renderLink();

        expect(link().hasAttribute('aria-describedby')).toBe(false);
        expect(container.querySelector('p')).toBeNull();
      });
    });
  });
});
