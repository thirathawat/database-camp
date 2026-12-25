import DiskStack from 'common/components/DiskStack';
import type { ProgressDisksProps } from './types';

/**
 * Progress as the three disks: the first with anything done, the second from
 * half and the third when all is done. The count has to be there in words.
 */
export default function ProgressDisks({
  doneCount,
  totalCount,
  className,
}: ProgressDisksProps) {
  const thresholds = [1, totalCount / 2, totalCount];
  const filledCount =
    doneCount > 0
      ? thresholds.filter((needed) => doneCount >= needed).length
      : 0;

  return <DiskStack className={className} filledCount={filledCount} />;
}
