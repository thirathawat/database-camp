import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { DiskStackProps } from 'common/components/DiskStack/types';

describe('<Logo />', async () => {
  const DiskStackSpy = vi.fn<(props: DiskStackProps) => ReactNode>(() => null);
  vi.doMock('common/components/DiskStack', () => ({ default: DiskStackSpy }));

  const { default: Logo } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be one picture named Database Camp with a full stack', () => {
        render(<Logo />);

        expect(
          screen.getByRole('img', { name: 'Database Camp' }),
        ).toBeDefined();
        expect(DiskStackSpy.mock.lastCall?.[0].filledCount).toBe(3);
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
