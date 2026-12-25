import type { Profile } from 'modules/api/types';

export type ProfileSummaryProps = Pick<
  Profile,
  'name' | 'points' | 'rank' | 'joinedAt'
>;
