import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import styles from './styles.module.css';

describe('<Disk />', async () => {
  const { default: Disk } = await import('.');

  describe.each`
    isFilled
    ${true}
    ${false}
  `('isFilled = $isFilled', ({ isFilled }) => {
    describe('display', () => {
      it('should draw a disk with its lid at that height', () => {
        const { container } = render(
          <svg>
            <Disk top={30} isFilled={isFilled} />
          </svg>,
        );

        const disk = container.querySelector('g');
        expect(disk?.classList.contains(styles.filled ?? '')).toBe(isFilled);
        expect(disk?.querySelector('ellipse')?.getAttribute('cy')).toBe('30');
        expect(disk?.querySelector('path')?.getAttribute('d')).toBe(
          'M4 30v20a26 8 0 0 0 52 0v-20',
        );
      });
    });
  });
});
