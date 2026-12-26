// Package learner holds the rules about learners: accounts, sessions, points,
// hints, progress, peer review, exam attempts, badges and the leaderboard. It
// knows nothing about JSON, HTTP or MongoDB.
package learner

import (
	"errors"
	"slices"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

// ErrNotFound tells that there is no learner, session, attempt or submission
// that was asked for.
var ErrNotFound = errors.New("learner record does not exist")

// Role says what an account may do.
type Role string

// The roles an account can have. An admin can do everything a learner can.
const (
	RoleLearner Role = "learner"
	RoleAdmin   Role = "admin"
)

// Learner is one account and its progress.
type Learner struct {
	ID   string
	Name string
	// Email is in lower case and belongs to one account.
	Email        string
	PasswordHash []byte
	// PasswordVersion counts the resets of the password. A session of an earlier
	// version has ended.
	PasswordVersion int
	Role            Role
	Points          int
	// CompletedActivityIDs can hold activities that are in no published lesson
	// anymore. Those do not count.
	CompletedActivityIDs []string
	OpenedHints          []HintKey
	LastLessonID         string
	CreatedAt            time.Time
}

// HintKey names one hint of one activity.
type HintKey struct {
	ActivityID string
	HintID     string
}

func (l Learner) hasCompleted(activityID string) bool {
	return slices.Contains(l.CompletedActivityIDs, activityID)
}

func (l Learner) hasOpened(hint HintKey) bool {
	return slices.Contains(l.OpenedHints, hint)
}

// completedCount returns how many activities of lesson the learner completed.
func (l Learner) completedCount(lesson course.Lesson) int {
	count := 0
	for _, activity := range lesson.Activities {
		if l.hasCompleted(activity.ID) {
			count++
		}
	}
	return count
}
