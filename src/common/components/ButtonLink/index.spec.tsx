import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import styles from 'common/styles/button.module.css';

describe('<ButtonLink />', async () => {
  const { default: ButtonLink } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be a link to the address that looks like the main button', () => {
        render(<ButtonLink to="/course">เริ่มเรียน</ButtonLink>, {
          wrapper: MemoryRouter,
        });

        const link = screen.getByRole('link', { name: 'เริ่มเรียน' });
        expect(link.getAttribute('href')).toBe('/course');
        expect(link.classList).toContain(styles.button);
        expect(link.classList).toContain(styles.main);
      });

      it('should keep the class name given to it', () => {
        render(
          <ButtonLink className="extra" to="/course">
            เริ่มเรียน
          </ButtonLink>,
          { wrapper: MemoryRouter },
        );

        const link = screen.getByRole('link');
        expect(link.classList).toContain('extra');
        expect(link.classList).toContain(styles.main);
      });
    });
  });

  describe.each`
    variant
    ${'nextStep'}
    ${'soft'}
  `('variant = $variant', ({ variant }) => {
    describe('display', () => {
      it('should use the look of the variant', () => {
        render(
          <ButtonLink variant={variant} to="/course">
            เริ่มเรียน
          </ButtonLink>,
          { wrapper: MemoryRouter },
        );

        expect(screen.getByRole('link').classList).toContain(styles[variant]);
      });
    });
  });
});
