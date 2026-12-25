package learner

import (
	"context"
	"errors"
	"slices"
	"sync"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

var (
	rightChoice = ActivityAnswer{ActivityID: "choice", Answer: course.ChosenOptions{"a"}}
	wrongChoice = ActivityAnswer{ActivityID: "choice", Answer: course.ChosenOptions{"b"}}
)

// answer sends the answer as the learner that storage holds.
func (f studyFixture) answer(t *testing.T, answer ActivityAnswer) AnswerResult {
	t.Helper()
	result, err := f.study.Answer(context.Background(), f.learners.learners["mint"], answer)
	if err != nil {
		t.Fatalf("Answer: %v", err)
	}
	return result
}

func TestAnswerGivesPointsOnce(t *testing.T) {
	f := newStudyFixture()

	wrong := f.answer(t, wrongChoice)
	first := f.answer(t, rightChoice)
	again := f.answer(t, rightChoice)
	wrongAfterwards := f.answer(t, wrongChoice)

	for _, test := range []struct {
		name string
		got  AnswerResult
		want AnswerResult
	}{
		{"wrong", wrong, AnswerResult{}},
		{"right", first, AnswerResult{IsCorrect: true, PointsEarned: 10, Points: 10}},
		{"right again", again, AnswerResult{IsCorrect: true, Points: 10}},
		{"wrong afterwards", wrongAfterwards, AnswerResult{Points: 10}},
	} {
		if test.got != test.want {
			t.Errorf("%s answer = %+v, want %+v", test.name, test.got, test.want)
		}
	}
	if got := f.learners.learners["mint"].CompletedActivityIDs; !slices.Equal(got, []string{"choice"}) {
		t.Errorf("completed = %v, want choice once", got)
	}
}

func TestSameRightAnswerAtTheSameMoment(t *testing.T) {
	f := newStudyFixture()
	learner := newLearner()
	results := make([]AnswerResult, 8)
	var wg sync.WaitGroup
	for i := range results {
		wg.Go(func() {
			var err error
			if results[i], err = f.study.Answer(context.Background(), learner, rightChoice); err != nil {
				t.Errorf("Answer: %v", err)
			}
		})
	}
	wg.Wait()

	earned := 0
	for _, result := range results {
		earned += result.PointsEarned
	}
	if points := f.learners.learners["mint"].Points; earned != 10 || points != 10 {
		t.Errorf("points earned = %d, stored = %d, want 10", earned, points)
	}
}

func TestAnswerKeepsTheFirstFilledDiagram(t *testing.T) {
	unfinished := hotel()
	unfinished.Tables = []course.Table{{Name: "guest", Columns: []course.Column{{}}}}
	f := newStudyFixture()

	gaps := f.answer(t, ActivityAnswer{ActivityID: "draw", Answer: unfinished})
	if len(f.submissions.submissions) != 0 || gaps.IsCorrect {
		t.Fatalf("unfinished diagram: result = %+v, kept = %+v, want incorrect and none kept", gaps, f.submissions.submissions)
	}

	wrong := f.answer(t, ActivityAnswer{ActivityID: "draw", Answer: guestWithoutKey()})
	right := f.answer(t, ActivityAnswer{ActivityID: "draw", Answer: hotel()})

	if wrong != (AnswerResult{}) || right != (AnswerResult{IsCorrect: true, PointsEarned: 30, Points: 30}) {
		t.Errorf("results = %+v, %+v, want incorrect, then correct with 30 points", wrong, right)
	}
	if len(f.submissions.submissions) != 1 {
		t.Fatalf("kept = %+v, want one", f.submissions.submissions)
	}
	kept := f.submissions.submissions[0]
	if kept.ID == "" || kept.ActivityID != "draw" || kept.LearnerID != "mint" || kept.Diagram.Tables[0].Columns[0].IsPrimaryKey {
		t.Errorf("kept = %+v, want the first filled diagram", kept)
	}
}

// The diagram is kept before the points, so that a learner with the points of a
// diagram activity can always review.
func TestAnswerGivesNoPointsWithoutKeepingTheDiagram(t *testing.T) {
	f := newStudyFixture()
	f.submissions.fails["keep"] = true

	_, err := f.study.Answer(context.Background(), newLearner(), ActivityAnswer{ActivityID: "draw", Answer: hotel()})

	if !errors.Is(err, errStorage) || f.learners.learners["mint"].Points != 0 {
		t.Errorf("error = %v with %d points, want %v without points", err, f.learners.learners["mint"].Points, errStorage)
	}
}

func TestAnswerRefused(t *testing.T) {
	type testCase struct {
		name   string
		answer ActivityAnswer
		change func(studyFixture)
		want   error
	}
	unchanged := func(studyFixture) {}
	tests := []testCase{
		{"unfit", ActivityAnswer{ActivityID: "choice", Answer: course.ChosenOptions{"z"}}, unchanged, course.ErrUnfitAnswer},
		{"of another kind", ActivityAnswer{ActivityID: "choice", Answer: hotel()}, unchanged, course.ErrUnfitAnswer},
		{"unfit diagram", ActivityAnswer{ActivityID: "draw", Answer: course.Diagram{Tables: []course.Table{{Name: "hotel"}}}}, unchanged, course.ErrUnfitAnswer},
		{"unknown activity", ActivityAnswer{ActivityID: "gone", Answer: course.ChosenOptions{"a"}}, unchanged, course.ErrNotFound},
		{"draft lesson", rightChoice, func(f studyFixture) { f.lessons.document("hotel").Published = false }, course.ErrNotFound},
		{"lesson without its topic", rightChoice, func(f studyFixture) { f.topics.documents = f.topics.documents[:1] }, course.ErrNotFound},
		{"lesson storage down", rightChoice, func(f studyFixture) { f.lessons.fails["find by activity"] = true }, errStorage},
		{"topic storage down", rightChoice, func(f studyFixture) { f.topics.fails["list"] = true }, errStorage},
		{"points storage down", rightChoice, func(f studyFixture) { f.learners.fails["complete"] = true }, errStorage},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			test.change(f)

			_, err := f.study.Answer(context.Background(), newLearner(), test.answer)

			if !errors.Is(err, test.want) {
				t.Errorf("Answer error = %v, want %v", err, test.want)
			}
			if f.learners.learners["mint"].Points != 0 || len(f.submissions.submissions) != 0 {
				t.Errorf("points = %d, kept = %+v, want nothing", f.learners.learners["mint"].Points, f.submissions.submissions)
			}
		})
	}
}
