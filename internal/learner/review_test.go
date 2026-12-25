package learner

import (
	"context"
	"errors"
	"maps"
	"reflect"
	"slices"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

var (
	ownSubmission    = Submission{ID: "own", ActivityID: "draw", LearnerID: "mint", Diagram: hotel()}
	fahSubmission    = Submission{ID: "of-fah", ActivityID: "draw", LearnerID: "fah", Diagram: guestWithoutKey()}
	tonSubmission    = Submission{ID: "of-ton", ActivityID: "draw", LearnerID: "ton", Diagram: hotel()}
	othersOfActivity = Submission{ID: "elsewhere", ActivityID: "other-draw", LearnerID: "fah", Diagram: hotel()}
)

// newReviewFixture is a study whose learner has submitted a diagram.
func newReviewFixture(others ...Submission) studyFixture {
	f := newStudyFixture()
	f.submissions.submissions = append([]Submission{ownSubmission}, others...)
	return f
}

// picks returns the IDs of the diagrams that the learner gets to review in many
// attempts.
func (f studyFixture) picks(t *testing.T) []string {
	t.Helper()
	seen := map[string]bool{}
	// With two to choose from, one is missed once in 2^99 runs.
	for range 100 {
		diagram, err := f.study.PickDiagramToReview(context.Background(), newLearner(), "review")
		if err != nil {
			t.Fatalf("PickDiagramToReview: %v", err)
		}
		seen[diagram.ID] = true
	}
	return slices.Sorted(maps.Keys(seen))
}

func TestPickDiagramToReview(t *testing.T) {
	t.Run("of another learner, without the author", func(t *testing.T) {
		f := newReviewFixture(fahSubmission, othersOfActivity)

		got, err := f.study.PickDiagramToReview(context.Background(), newLearner(), "review")

		want := DiagramForReview{ID: "of-fah", Diagram: guestWithoutKey()}
		if err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("PickDiagramToReview = %+v, %v, want %+v", got, err, want)
		}
	})
	t.Run("any of the others", func(t *testing.T) {
		f := newReviewFixture(fahSubmission, tonSubmission)

		if got, want := f.picks(t), []string{"of-fah", "of-ton"}; !slices.Equal(got, want) {
			t.Errorf("picked %v, want %v", got, want)
		}
	})
	t.Run("any sample while there is no other", func(t *testing.T) {
		f := newReviewFixture(othersOfActivity)
		lesson := hotelLesson()
		review := lesson.Activities[2].Exercise.(course.PeerReview)
		review.Samples = append(review.Samples, course.SampleDiagram{ID: "sample-2", Diagram: hotel()})
		lesson.Activities[2].Exercise = review
		f.lessons.document("hotel").Content = lesson

		if got, want := f.picks(t), []string{"sample", "sample-2"}; !slices.Equal(got, want) {
			t.Errorf("picked %v, want %v", got, want)
		}
	})
}

func TestAnswerPeerReview(t *testing.T) {
	right := AnswerResult{IsCorrect: true, PointsEarned: 15, Points: 15}
	tests := []struct {
		name     string
		reviewed string
		flaws    course.NamedFlaws
		want     AnswerResult
	}{
		{"flaws of the submitted diagram", "of-fah", course.NamedFlaws{course.WrongKey}, right},
		{"flaws it does not have", "of-fah", course.NamedFlaws{course.MissingTable}, AnswerResult{}},
		{"no flaw in a right diagram", "of-ton", course.NamedFlaws{}, right},
		{"flaws of a sample", "sample", course.NamedFlaws{course.WrongKey}, right},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newReviewFixture(fahSubmission, tonSubmission)

			got := f.answer(t, ActivityAnswer{ActivityID: "review", Answer: test.flaws, ReviewedID: test.reviewed})

			if got != test.want {
				t.Errorf("Answer = %+v, want %+v", got, test.want)
			}
			if len(f.submissions.submissions) != 3 {
				t.Errorf("kept = %+v, want no new one", f.submissions.submissions)
			}
		})
	}
}

func TestPeerReviewRefused(t *testing.T) {
	flaws := course.NamedFlaws{course.WrongKey}
	review := func(reviewedID string) ActivityAnswer {
		return ActivityAnswer{ActivityID: "review", Answer: flaws, ReviewedID: reviewedID}
	}
	withoutOwn := func(f studyFixture) { f.submissions.submissions = []Submission{fahSubmission} }
	unchanged := func(studyFixture) {}
	tests := []struct {
		name   string
		answer ActivityAnswer
		change func(studyFixture)
		want   error
	}{
		{"before the own diagram", review("of-fah"), withoutOwn, ErrReviewClosed},
		{"own diagram", review("own"), unchanged, ErrSubmissionGone},
		{"unknown diagram", review("gone"), unchanged, ErrSubmissionGone},
		{"diagram of another activity", review("elsewhere"), unchanged, ErrSubmissionGone},
		{"unknown flaw", ActivityAnswer{ActivityID: "review", Answer: course.NamedFlaws{"UGLY"}, ReviewedID: "of-fah"}, unchanged, course.ErrUnfitAnswer},
		// An answer to the exercise that the activity had before an edit.
		{"of another kind", ActivityAnswer{ActivityID: "review", Answer: hotel()}, withoutOwn, course.ErrUnfitAnswer},
		{"own diagram lookup fails", review("of-fah"), func(f studyFixture) { f.submissions.fails["has"] = true }, errStorage},
		{"reviewed diagram lookup fails", review("of-fah"), func(f studyFixture) { f.submissions.fails["find"] = true }, errStorage},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newReviewFixture(fahSubmission, othersOfActivity)
			test.change(f)

			_, err := f.study.Answer(context.Background(), newLearner(), test.answer)

			if !errors.Is(err, test.want) {
				t.Errorf("Answer error = %v, want %v", err, test.want)
			}
			if points := f.learners.learners["mint"].Points; points != 0 {
				t.Errorf("points = %d, want none", points)
			}
		})
	}
}

func TestPickDiagramToReviewRefused(t *testing.T) {
	tests := []struct {
		name       string
		activityID string
		change     func(studyFixture)
		want       error
	}{
		{"before the own diagram", "review", func(f studyFixture) { f.submissions.submissions = []Submission{fahSubmission} }, ErrReviewClosed},
		{"activity that is no peer review", "draw", func(studyFixture) {}, course.ErrNotFound},
		{"draft lesson", "review", func(f studyFixture) { f.lessons.document("hotel").Published = false }, course.ErrNotFound},
		{"own diagram lookup fails", "review", func(f studyFixture) { f.submissions.fails["has"] = true }, errStorage},
		{"random choice fails", "review", func(f studyFixture) { f.submissions.fails["random"] = true }, errStorage},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newReviewFixture()
			test.change(f)

			_, err := f.study.PickDiagramToReview(context.Background(), newLearner(), test.activityID)

			if !errors.Is(err, test.want) {
				t.Errorf("PickDiagramToReview error = %v, want %v", err, test.want)
			}
		})
	}
}
