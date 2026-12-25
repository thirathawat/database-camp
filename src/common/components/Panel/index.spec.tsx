import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import styles from './styles.module.css';

describe('<Panel />', async () => {
  const { default: Panel } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show its children on a white panel for work', () => {
        render(<Panel>เนื้อหา</Panel>);

        const panel = screen.getByText('เนื้อหา');
        expect(panel.tagName).toBe('SECTION');
        expect(panel.classList).toContain(styles.panel);
        expect(panel.classList).toContain(styles.work);
      });

      it('should keep the class name and name given to it', () => {
        render(
          <Panel className="extra" aria-label="เรื่องราว">
            เนื้อหา
          </Panel>,
        );

        const panel = screen.getByRole('region', { name: 'เรื่องราว' });
        expect(panel.classList).toContain('extra');
        expect(panel.classList).toContain(styles.work);
      });
    });
  });

  describe.each`
    variant
    ${'nextStep'}
    ${'story'}
    ${'part'}
  `('variant = $variant', ({ variant }) => {
    describe('display', () => {
      it('should use the look of the variant', () => {
        render(<Panel variant={variant}>เนื้อหา</Panel>);

        const panel = screen.getByText('เนื้อหา');
        expect(panel.classList).toContain(styles[variant]);
        expect(panel.classList).not.toContain(styles.work);
      });
    });
  });
});
