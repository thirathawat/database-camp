import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { DiskStackProps } from 'common/components/DiskStack/types';

describe('<ProgressDisks />', async () => {
  const DiskStackSpy = vi.fn<(props: DiskStackProps) => ReactNode>(() => null);
  vi.doMock('common/components/DiskStack', () => ({ default: DiskStackSpy }));

  const { default: ProgressDisks } = await import('.');

  describe.each`
    condition                   | doneCount | totalCount | filledCount
    ${'nothing is done'}        | ${0}      | ${4}       | ${0}
    ${'one is done'}            | ${1}      | ${4}       | ${1}
    ${'half are done'}          | ${2}      | ${4}       | ${2}
    ${'under half are done'}    | ${2}      | ${5}       | ${1}
    ${'over half are done'}     | ${3}      | ${5}       | ${2}
    ${'all but one are done'}   | ${3}      | ${4}       | ${2}
    ${'all are done'}           | ${4}      | ${4}       | ${3}
    ${'the only one is done'}   | ${1}      | ${1}       | ${3}
    ${'there is nothing to do'} | ${0}      | ${0}       | ${0}
  `('$condition', ({ doneCount, totalCount, filledCount }) => {
    describe('display', () => {
      it('should fill the disks that the progress earns', () => {
        render(<ProgressDisks doneCount={doneCount} totalCount={totalCount} />);

        expect(DiskStackSpy.mock.lastCall?.[0].filledCount).toBe(filledCount);
      });
    });
  });
});
