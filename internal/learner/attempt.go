package learner

import (
	"context"
	"slices"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

// Attempt is one submitted exam and its result, as storage keeps it.
type Attempt struct {
	ID        string
	LearnerID string
	ExamID    string
	Kind      course.ExamKind
	// TopicID and Title are those of the exam when it was taken. TopicID is set
	// for a topic exam only.
	TopicID string
	Title   string
	Result  course.ExamResult
	// IsPassed is never set for a placement test.
	IsPassed    bool
	SubmittedAt time.Time
}

// AttemptSummary is an attempt as it is listed.
type AttemptSummary struct {
	ID            string
	ExamID        string
	Kind          course.ExamKind
	Title         string
	SubmittedAt   time.Time
	CorrectCount  int
	QuestionCount int
	// IsPassed is nil for a placement test, which cannot be passed.
	IsPassed *bool
}

// AttemptResult is an attempt with its questions.
type AttemptResult struct {
	AttemptSummary
	// TopicID is set for a topic exam only.
	TopicID string
	// BadgeName is that of the exam now, and empty for a placement test.
	BadgeName string
	// Questions are as they were when the exam was taken.
	Questions []course.QuestionResult
	// RecommendedTopics are those of a placement test that learners can see, in
	// the order of the course.
	RecommendedTopics []TopicRef
}

// TopicRef names a topic.
type TopicRef struct {
	ID    string
	Title string
}

// AttemptLister lists the attempts of a learner.
type AttemptLister interface {
	// ListByLearner returns every attempt of the learner in no particular order.
	ListByLearner(ctx context.Context, learnerID string) ([]Attempt, error)
}

// history is the attempts of one learner.
type history []Attempt

func (h history) hasPassed(examID string) bool {
	return slices.ContainsFunc(h, func(a Attempt) bool { return a.ExamID == examID && a.IsPassed })
}

// placementTest returns the attempt at a placement test and whether there is one.
func (h history) placementTest() (Attempt, bool) {
	i := slices.IndexFunc(h, func(a Attempt) bool { return a.Kind == course.PlacementTest })
	if i < 0 {
		return Attempt{}, false
	}
	return h[i], true
}

// recommends reports whether the result of the attempt recommends the topic.
// Only a placement test has results by topic.
func (a Attempt) recommends(topicID string) bool {
	return slices.ContainsFunc(a.Result.Topics, func(t course.TopicResult) bool { return t.TopicID == topicID && t.IsRecommended() })
}

func (a Attempt) summary() AttemptSummary {
	summary := AttemptSummary{
		ID: a.ID, ExamID: a.ExamID, Kind: a.Kind, Title: a.Title, SubmittedAt: a.SubmittedAt,
		CorrectCount: a.Result.Correct(), QuestionCount: len(a.Result.Questions),
	}
	if a.Kind != course.PlacementTest {
		summary.IsPassed = &a.IsPassed
	}
	return summary
}
