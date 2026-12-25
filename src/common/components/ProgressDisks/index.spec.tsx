import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import diskStyles from 'common/components/DiskStack/components/Disk/styles.module.css';

describe('<ProgressDisks />', async () => {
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
        const { container } = render(
          <ProgressDisks doneCount={doneCount} totalCount={totalCount} />,
        );

        expect(
          container.getElementsByClassName(diskStyles.filled as string),
        ).toHaveLength(filledCount);
      });
    });
  });
});
