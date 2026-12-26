package server

import (
	"context"
	"net/http"
	"time"

	"github.com/thirathawat/database-camp/internal/learner"
)

// standing is what learners see of each other, as learner.Standing does.
type standing interface {
	ReadProfile(ctx context.Context, learnerID string) (learner.Profile, error)
	ReadLeaderboard(ctx context.Context, viewer learner.Learner) (learner.Leaderboard, error)
}

type profileJSON struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Points int    `json:"points"`
	// Rank is left out for an admin.
	Rank     int                 `json:"rank,omitempty"`
	JoinedAt time.Time           `json:"joinedAt"`
	Badges   []badgeJSON         `json:"badges"`
	Topics   []topicProgressJSON `json:"topics"`
}

type badgeJSON struct {
	ExamID string `json:"examId"`
	Name   string `json:"name"`
}

type topicProgressJSON struct {
	ID             string `json:"id"`
	Title          string `json:"title"`
	CompletedCount int    `json:"completedCount"`
	ActivityCount  int    `json:"activityCount"`
}

type leaderboardJSON struct {
	Learners []rankedLearnerJSON `json:"learners"`
	// Viewer is left out for an admin.
	Viewer *rankedLearnerJSON `json:"viewer,omitempty"`
}

type rankedLearnerJSON struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Points int    `json:"points"`
	Rank   int    `json:"rank"`
}

// addStandingRoutes adds the routes of profiles and the leaderboard.
func addStandingRoutes(mux *http.ServeMux, sessions sessions, standing standing) {
	mux.Handle("GET /api/learners/{id}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, _ learner.Learner) error {
		profile, err := standing.ReadProfile(r.Context(), r.PathValue("id"))
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, profileJSON{
			ID:       profile.ID,
			Name:     profile.Name,
			Points:   profile.Points,
			Rank:     profile.Rank,
			JoinedAt: profile.JoinedAt,
			Badges:   convertAll(profile.Badges, func(b learner.EarnedBadge) badgeJSON { return badgeJSON(b) }),
			Topics:   convertAll(profile.Topics, func(t learner.TopicProgress) topicProgressJSON { return topicProgressJSON(t) }),
		})
	}))
	mux.Handle("GET /api/leaderboard", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		board, err := standing.ReadLeaderboard(r.Context(), viewer)
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, leaderboardJSON{
			Learners: convertAll(board.Learners, func(l learner.RankedLearner) rankedLearnerJSON { return rankedLearnerJSON(l) }),
			Viewer:   (*rankedLearnerJSON)(board.Viewer),
		})
	}))
}
