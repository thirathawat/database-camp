import type { Dependency } from 'modules/exercise/types';

/**
 * Names what a dependency says, whatever the order of its determinants. Only a
 * finished dependency says something, so only those can repeat each other.
 */
export default function getDependencyKey({
  determinants,
  dependent,
}: Dependency): string | undefined {
  const isFinished =
    dependent && determinants.length > 0 && determinants.every(Boolean);
  return isFinished
    ? JSON.stringify([[...determinants].sort(), dependent])
    : undefined;
}
