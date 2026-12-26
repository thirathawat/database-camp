package learner

import (
	"context"
	"errors"
	"math/rand/v2"
	"slices"

	"github.com/thirathawat/database-camp/internal/course"
)

// Errors of a peer review.
var (
	// ErrReviewClosed tells that the learner has not submitted a diagram of
	// their own.
	ErrReviewClosed = errors.New("peer review is not open yet")
	// ErrSubmissionGone tells that there is no such diagram to review.
	ErrSubmissionGone = errors.New("reviewed diagram does not exist")
)

// SubmissionStore keeps the diagrams that learners can review.
type SubmissionStore interface {
	// Keep adds submission unless the learner has one for the activity already,
	// also when both are added at the same moment.
	Keep(ctx context.Context, submission Submission) error
	// Has reports whether the learner has a submission for the activity.
	Has(ctx context.Context, authorship Authorship) (bool, error)
	// FindOfAnother returns the submission with the ID, or ErrNotFound when the
	// activity has none or it is the reviewer's own.
	FindOfAnother(ctx context.Context, sought SoughtSubmission) (Submission, error)
	// FindRandomOfAnother returns a submission for the activity that is not the
	// reviewer's own, chosen at random, or ErrNotFound.
	FindRandomOfAnother(ctx context.Context, scope ReviewScope) (Submission, error)
}

// Submission is the first filled diagram that a learner answered to a diagram
// activity.
type Submission struct {
	ID         string
	ActivityID string
	LearnerID  string
	Diagram    course.Diagram
}

// Authorship is a learner and an activity that the learner may have answered.
type Authorship struct {
	ActivityID string
	LearnerID  string
}

// ReviewScope is the diagram activity whose submissions a reviewer gets.
type ReviewScope struct {
	ActivityID string
	ReviewerID string
}

// SoughtSubmission names one submission within the scope of a review.
type SoughtSubmission struct {
	ID string
	ReviewScope
}

// DiagramForReview is a diagram to review, without its author.
type DiagramForReview struct {
	// ID goes back with the answer.
	ID      string
	Diagram course.Diagram
}

// PickDiagramToReview chooses a diagram for a peer review activity: a random
// submission of another learner, else one of the samples. It returns
// course.ErrNotFound for an activity that is no published peer review, or
// ErrReviewClosed.
func (s *Study) PickDiagramToReview(ctx context.Context, learner Learner, activityID string) (DiagramForReview, error) {
	_, activity, err := s.findPublishedActivity(ctx, activityID)
	if err != nil {
		return DiagramForReview{}, err
	}
	review, ok := activity.Exercise.(course.PeerReview)
	if !ok {
		return DiagramForReview{}, course.ErrNotFound
	}
	if err := s.checkReviewOpen(ctx, learner, review); err != nil {
		return DiagramForReview{}, err
	}

	submission, err := s.submissions.FindRandomOfAnother(ctx, ReviewScope{
		ActivityID: review.DiagramActivityID,
		ReviewerID: learner.ID,
	})
	if errors.Is(err, ErrNotFound) {
		// A published peer review has a sample, which course.PeerReview.Problems
		// checks.
		sample := review.Samples[rand.IntN(len(review.Samples))]
		return DiagramForReview{
			ID:      sample.ID,
			Diagram: sample.Diagram,
		}, nil
	}
	if err != nil {
		return DiagramForReview{}, err
	}
	return DiagramForReview{
		ID:      submission.ID,
		Diagram: submission.Diagram,
	}, nil
}

// gradeReview grades the flaws that the learner named in the diagram that
// answer refers to.
func (s *Study) gradeReview(ctx context.Context, learner Learner, lesson course.Lesson, review course.PeerReview, answer ActivityAnswer) (bool, error) {
	// An answer of another kind is for the exercise before an edit, and the
	// learner has to load the lesson again, not another diagram.
	if _, ok := answer.Answer.(course.NamedFlaws); !ok {
		return false, course.ErrUnfitAnswer
	}
	if err := s.checkReviewOpen(ctx, learner, review); err != nil {
		return false, err
	}
	reviewed, err := s.findReviewedDiagram(ctx, review, SoughtSubmission{
		ID: answer.ReviewedID,
		ReviewScope: ReviewScope{
			ActivityID: review.DiagramActivityID,
			ReviewerID: learner.ID,
		},
	})
	if err != nil {
		return false, err
	}
	return lesson.GradeReview(review, answer.Answer, reviewed)
}

// checkReviewOpen returns ErrReviewClosed until the learner has submitted a
// diagram to the activity that is reviewed.
func (s *Study) checkReviewOpen(ctx context.Context, learner Learner, review course.PeerReview) error {
	hasSubmitted, err := s.submissions.Has(ctx, Authorship{
		ActivityID: review.DiagramActivityID,
		LearnerID:  learner.ID,
	})
	if err != nil {
		return err
	}
	if !hasSubmitted {
		return ErrReviewClosed
	}
	return nil
}

// findReviewedDiagram returns the submission or sample that sought names, or
// ErrSubmissionGone.
func (s *Study) findReviewedDiagram(ctx context.Context, review course.PeerReview, sought SoughtSubmission) (course.Diagram, error) {
	submission, err := s.submissions.FindOfAnother(ctx, sought)
	if !errors.Is(err, ErrNotFound) {
		return submission.Diagram, err
	}
	i := slices.IndexFunc(review.Samples, func(sample course.SampleDiagram) bool { return sample.ID == sought.ID })
	if i < 0 {
		return course.Diagram{}, ErrSubmissionGone
	}
	return review.Samples[i].Diagram, nil
}
