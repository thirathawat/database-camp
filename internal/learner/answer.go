package learner

import (
	"context"
	"crypto/rand"

	"github.com/thirathawat/database-camp/internal/course"
)

// ActivityAnswer is what a learner answered to one activity.
type ActivityAnswer struct {
	ActivityID string
	Answer     course.Answer
	// ReviewedID names the submission or sample diagram of a peer review.
	ReviewedID string
}

// AnswerResult is what an answer to an activity led to.
type AnswerResult struct {
	IsCorrect bool
	// PointsEarned is zero unless this answer completed the activity.
	PointsEarned int
	// Points is what the learner has now.
	Points int
}

// Answer grades an answer to an activity of a published lesson. The first right
// one completes the activity and gives its points. It returns
// course.ErrNotFound or course.ErrUnfitAnswer, and for a peer review also
// ErrReviewClosed or ErrSubmissionGone.
func (s *Study) Answer(ctx context.Context, learner Learner, answer ActivityAnswer) (AnswerResult, error) {
	lesson, activity, err := s.findPublishedActivity(ctx, answer.ActivityID)
	if err != nil {
		return AnswerResult{}, err
	}

	var isCorrect bool
	switch exercise := activity.Exercise.(type) {
	case course.GradedExercise:
		isCorrect, err = exercise.Grade(answer.Answer)
	case course.PeerReview:
		isCorrect, err = s.gradeReview(ctx, learner, lesson, exercise, answer)
	}
	if err != nil {
		return AnswerResult{}, err
	}

	// The diagram is kept first: a learner who has the points can then always
	// review.
	if diagram, ok := answer.Answer.(course.Diagram); ok && diagram.IsFilled() {
		submission := Submission{
			ID:         rand.Text(),
			ActivityID: activity.ID,
			LearnerID:  learner.ID,
			Diagram:    diagram,
		}
		if err := s.submissions.Keep(ctx, submission); err != nil {
			return AnswerResult{}, err
		}
	}

	if !isCorrect {
		return AnswerResult{Points: learner.Points}, nil
	}
	total, isFirst, err := s.progress.CompleteActivity(ctx, Completion{
		LearnerID:  learner.ID,
		ActivityID: activity.ID,
		Points:     activity.Points,
	})
	if err != nil {
		return AnswerResult{}, err
	}
	result := AnswerResult{
		IsCorrect: true,
		Points:    total,
	}
	if isFirst {
		result.PointsEarned = activity.Points
	}
	return result, nil
}

// findPublishedActivity returns the activity and its lesson, or course.ErrNotFound
// when learners cannot see them.
func (s *Study) findPublishedActivity(ctx context.Context, activityID string) (course.Lesson, course.Activity, error) {
	lesson, err := s.lessons.FindPublishedByActivity(ctx, activityID)
	if err != nil {
		return course.Lesson{}, course.Activity{}, err
	}
	if _, err := s.findTopic(ctx, lesson.Content); err != nil {
		return course.Lesson{}, course.Activity{}, err
	}
	// FindPublishedByActivity returns a lesson that has the activity.
	activity, _ := lesson.Content.Activity(activityID)
	return lesson.Content, activity, nil
}
