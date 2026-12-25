import type { Leaderboard } from 'modules/api/types';

export interface LeaderboardRowProps {
  learner: Leaderboard['learners'][number];
  /** Whether this is the signed-in learner. */
  isViewer: boolean;
}
