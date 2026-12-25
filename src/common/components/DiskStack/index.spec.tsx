import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import diskStyles from './components/Disk/styles.module.css';

describe('<DiskStack />', async () => {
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
        const { container } = render(<DiskStack filledCount={filledCount} />);

        const disks = [...container.querySelectorAll('g')];
        const tops = disks.map((disk) =>
          disk.querySelector('ellipse')?.getAttribute('cy'),
        );
        expect(tops).toEqual(['50', '30', '10']);
        expect(
          disks.map((disk) =>
            disk.classList.contains(diskStyles.filled as string),
          ),
        ).toEqual(filled);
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
