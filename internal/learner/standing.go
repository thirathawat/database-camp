package learner

import (
	"context"
	"slices"
	"time"
)

// leaderboardSize is how many learners the leaderboard lists.
const leaderboardSize = 20

// RankingStore reads learners by their points.
type RankingStore interface {
	// Find returns ErrNotFound when there is no account with id.
	Find(ctx context.Context, id string) (Learner, error)
	// ListTop returns at most limit learners who are not admins, those with the
	// most points first and, among equals, those registered first.
	ListTop(ctx context.Context, limit int) ([]ScoredLearner, error)
	// CountAbove returns how many learners who are not admins have more points.
	CountAbove(ctx context.Context, points int) (int, error)
}

// ScoredLearner is what the leaderboard shows of an account.
type ScoredLearner struct {
	ID     string
	Name   string
	Points int
}

// Standing is what learners see of each other: profiles and the leaderboard.
type Standing struct {
	learners RankingStore
	attempts AttemptLister
	topics   TopicLister
	lessons  LessonLister
	exams    ExamLister
}

// NewStanding returns the standing of learners in the course in topics, lessons
// and exams.
func NewStanding(learners RankingStore, attempts AttemptLister, topics TopicLister, lessons LessonLister, exams ExamLister) *Standing {
	return &Standing{
		learners: learners,
		attempts: attempts,
		topics:   topics,
		lessons:  lessons,
		exams:    exams,
	}
}

// Profile is what learners see of one account. It has no email address.
type Profile struct {
	ID     string
	Name   string
	Points int
	// Rank is zero for an admin, who has none.
	Rank     int
	JoinedAt time.Time
	// Badges is in the order they were earned.
	Badges []EarnedBadge
	// Topics holds those with published activities, in the order of the course.
	Topics []TopicProgress
}

// EarnedBadge is the badge of an exam that the learner passed.
type EarnedBadge struct {
	ExamID string
	Name   string
}

// TopicProgress counts the completed activities of a topic.
type TopicProgress struct {
	ID             string
	Title          string
	CompletedCount int
	ActivityCount  int
}

// Leaderboard is the learners with the most points.
type Leaderboard struct {
	Learners []RankedLearner
	// Viewer is nil for an admin.
	Viewer *RankedLearner
}

// RankedLearner is a learner with a rank. Learners with equal points share it,
// and the next rank skips as many places.
type RankedLearner struct {
	ID     string
	Name   string
	Points int
	Rank   int
}

// ReadProfile returns the profile of an account, or ErrNotFound.
func (s *Standing) ReadProfile(ctx context.Context, learnerID string) (Profile, error) {
	learner, err := s.learners.Find(ctx, learnerID)
	if err != nil {
		return Profile{}, err
	}
	visible, err := loadSyllabus(ctx, s.topics, s.lessons, s.exams)
	if err != nil {
		return Profile{}, err
	}
	attempts, err := s.attempts.ListByLearner(ctx, learner.ID)
	if err != nil {
		return Profile{}, err
	}

	profile := Profile{
		ID:       learner.ID,
		Name:     learner.Name,
		Points:   learner.Points,
		JoinedAt: learner.CreatedAt,
		Badges:   visible.badges(attempts),
		Topics:   visible.progressOf(learner),
	}
	if learner.Role != RoleAdmin {
		if profile.Rank, err = s.findRank(ctx, learner.Points); err != nil {
			return Profile{}, err
		}
	}
	return profile, nil
}

// ReadLeaderboard returns the top learners and the own place of viewer.
func (s *Standing) ReadLeaderboard(ctx context.Context, viewer Learner) (Leaderboard, error) {
	top, err := s.learners.ListTop(ctx, leaderboardSize)
	if err != nil {
		return Leaderboard{}, err
	}
	var board Leaderboard
	for i, learner := range top {
		row := RankedLearner{
			ID:     learner.ID,
			Name:   learner.Name,
			Points: learner.Points,
			Rank:   i + 1,
		}
		if i > 0 && learner.Points == board.Learners[i-1].Points {
			row.Rank = board.Learners[i-1].Rank
		}
		board.Learners = append(board.Learners, row)
	}

	if viewer.Role != RoleAdmin {
		rank, err := s.findRank(ctx, viewer.Points)
		if err != nil {
			return Leaderboard{}, err
		}
		board.Viewer = &RankedLearner{
			ID:     viewer.ID,
			Name:   viewer.Name,
			Points: viewer.Points,
			Rank:   rank,
		}
	}
	return board, nil
}

// findRank returns the rank of a learner with points.
func (s *Standing) findRank(ctx context.Context, points int) (int, error) {
	above, err := s.learners.CountAbove(ctx, points)
	if err != nil {
		return 0, err
	}
	return above + 1, nil
}

// badges returns a badge for each exam that attempts passed, in the order they
// were first passed.
func (s syllabus) badges(attempts []GradedAttempt) []EarnedBadge {
	oldestFirst := slices.SortedFunc(slices.Values(attempts), func(a, b GradedAttempt) int { return a.SubmittedAt.Compare(b.SubmittedAt) })
	var badges []EarnedBadge
	for _, attempt := range oldestFirst {
		isEarned := slices.ContainsFunc(badges, func(b EarnedBadge) bool { return b.ExamID == attempt.ExamID })
		if attempt.IsPassed && !isEarned {
			badges = append(badges, EarnedBadge{
				ExamID: attempt.ExamID,
				Name:   s.exams[attempt.ExamID].Content.Badge.Name,
			})
		}
	}
	return badges
}

// progressOf returns the progress of learner in each topic with activities.
func (s syllabus) progressOf(learner Learner) []TopicProgress {
	var progress []TopicProgress
	for _, topic := range s.topics {
		entry := TopicProgress{
			ID:    topic.id,
			Title: topic.content.Title,
		}
		for _, lesson := range topic.lessons {
			entry.ActivityCount += len(lesson.Content.Activities)
			entry.CompletedCount += learner.completedCount(lesson.Content)
		}
		if entry.ActivityCount > 0 {
			progress = append(progress, entry)
		}
	}
	return progress
}
