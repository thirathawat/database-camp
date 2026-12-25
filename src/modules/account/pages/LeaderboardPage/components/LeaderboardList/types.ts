import type { Leaderboard } from 'modules/api/types';

export interface LeaderboardListProps {
  learners: Leaderboard['learners'];
  /** The signed-in learner; an admin has no place here. */
  viewerId?: string;
}
