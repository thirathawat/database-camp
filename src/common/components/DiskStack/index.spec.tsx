import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { DiskProps } from './components/Disk/types';

describe('<DiskStack />', async () => {
  const DiskSpy = vi.fn<(props: DiskProps) => ReactNode>(() => null);
  vi.doMock('./components/Disk', () => ({ default: DiskSpy }));

  const { default: DiskStack } = await import('.');

  describe.each`
    filledCount | filled
    ${0}        | ${[false, false, false]}
    ${1}        | ${[true, false, false]}
    ${2}        | ${[true, true, false]}
    ${3}        | ${[true, true, true]}
  `('filledCount = $filledCount', ({ filledCount, filled }) => {
    describe('display', () => {
      it('should fill that many of three disks from the bottom', () => {
        render(<DiskStack filledCount={filledCount} />);

        const disks = DiskSpy.mock.calls.map(([props]) => props);
        expect(disks.map((disk) => disk.top)).toEqual([50, 30, 10]);
        expect(disks.map((disk) => disk.isFilled)).toEqual(filled);
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on a drawing hidden from screen readers', () => {
        const { container } = render(
          <DiskStack filledCount={3} className="extra" />,
        );

        const drawing = container.querySelector('svg');
        expect(drawing?.classList).toContain('extra');
        expect(drawing?.getAttribute('aria-hidden')).toBe('true');
      });
    });
  });
});
