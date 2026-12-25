import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import diskStyles from 'common/components/DiskStack/components/Disk/styles.module.css';

describe('<Logo />', async () => {
  const { default: Logo } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be one picture named Database Camp with a full stack', () => {
        const { container } = render(<Logo />);

        expect(
          screen.getByRole('img', { name: 'Database Camp' }),
        ).toBeDefined();
        expect(
          container.getElementsByClassName(diskStyles.filled as string),
        ).toHaveLength(3);
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the logo', () => {
        render(<Logo className="extra" />);

        expect(screen.getByRole('img').classList).toContain('extra');
      });
    });
  });
});
