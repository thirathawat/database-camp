package learner

import (
	"context"
	"errors"
	"slices"
	"sync"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

// choiceHint is a request for the hint of the activity "choice" with the cost
// that the hotel lesson has.
func choiceHint(number int) HintRequest {
	costs := map[int]int{1: 0, 2: 20, 3: 5}
	return HintRequest{ActivityID: "choice", HintID: "choice-" + string(rune('0'+number)), Cost: costs[number]}
}

func opened(hintID string) HintKey {
	return HintKey{ActivityID: "choice", HintID: hintID}
}

func TestOpenHint(t *testing.T) {
	changedCost := func(request HintRequest) HintRequest {
		request.Cost++
		return request
	}
	tests := []struct {
		name       string
		points     int
		opened     []HintKey
		request    HintRequest
		want       RevealedHint
		wantErr    error
		wantPoints int
		wantOpened []HintKey
	}{
		{
			name:       "free hint",
			request:    choiceHint(1),
			want:       RevealedHint{Text: "Look for a noun."},
			wantOpened: []HintKey{opened("choice-1")},
		},
		{
			name:       "paid hint",
			points:     25,
			opened:     []HintKey{opened("choice-1")},
			request:    choiceHint(2),
			want:       RevealedHint{Text: "A person.", Points: 5},
			wantPoints: 5,
			wantOpened: []HintKey{opened("choice-1"), opened("choice-2")},
		},
		{
			name:       "all points",
			points:     20,
			opened:     []HintKey{opened("choice-1")},
			request:    choiceHint(2),
			want:       RevealedHint{Text: "A person."},
			wantOpened: []HintKey{opened("choice-1"), opened("choice-2")},
		},
		{
			name:       "open hint without charge, whatever the cost",
			points:     7,
			opened:     []HintKey{opened("choice-2")},
			request:    changedCost(choiceHint(2)),
			want:       RevealedHint{Text: "A person.", Points: 7},
			wantPoints: 7,
			wantOpened: []HintKey{opened("choice-2")},
		},
		{
			name:       "another cost",
			points:     25,
			request:    changedCost(choiceHint(2)),
			wantErr:    ErrHintChanged,
			wantPoints: 25,
		},
		{
			name:    "hint that is gone",
			request: choiceHint(4),
			wantErr: ErrHintChanged,
		},
		{
			name:       "opened hint that is gone",
			opened:     []HintKey{opened("choice-4")},
			request:    choiceHint(4),
			wantErr:    ErrHintChanged,
			wantOpened: []HintKey{opened("choice-4")},
		},
		{
			name:       "first hint still closed",
			points:     25,
			request:    choiceHint(2),
			wantErr:    ErrHintOutOfOrder,
			wantPoints: 25,
		},
		{
			name:       "second hint still closed, before the points are looked at",
			opened:     []HintKey{opened("choice-1")},
			request:    choiceHint(3),
			wantErr:    ErrHintOutOfOrder,
			wantOpened: []HintKey{opened("choice-1")},
		},
		{
			name:       "a hint of another activity does not count",
			points:     25,
			opened:     []HintKey{{ActivityID: "draw", HintID: "choice-1"}},
			request:    choiceHint(2),
			wantErr:    ErrHintOutOfOrder,
			wantPoints: 25,
			wantOpened: []HintKey{{ActivityID: "draw", HintID: "choice-1"}},
		},
		{
			name:       "not enough points",
			points:     19,
			opened:     []HintKey{opened("choice-1")},
			request:    choiceHint(2),
			wantErr:    ErrHintUnaffordable,
			wantPoints: 19,
			wantOpened: []HintKey{opened("choice-1")},
		},
		{
			name:    "unknown activity",
			request: HintRequest{ActivityID: "gone", HintID: "choice-1"},
			wantErr: course.ErrNotFound,
		},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			learner := newLearner()
			learner.Points, learner.OpenedHints = test.points, test.opened
			f.learners.learners["mint"] = learner

			got, err := f.study.OpenHint(context.Background(), learner, test.request)

			if !errors.Is(err, test.wantErr) || got != test.want {
				t.Errorf("OpenHint = %+v, %v, want %+v, %v", got, err, test.want, test.wantErr)
			}
			stored := f.learners.learners["mint"]
			if stored.Points != test.wantPoints || !slices.Equal(stored.OpenedHints, test.wantOpened) {
				t.Errorf("stored %d points and %v, want %d and %v", stored.Points, stored.OpenedHints, test.wantPoints, test.wantOpened)
			}
		})
	}
}

func TestSameHintAtTheSameMomentIsPaidOnce(t *testing.T) {
	f := newStudyFixture()
	learner := newLearner()
	learner.Points, learner.OpenedHints = 20, []HintKey{opened("choice-1")}
	f.learners.learners["mint"] = learner
	var wg sync.WaitGroup
	for range 8 {
		wg.Go(func() {
			got, err := f.study.OpenHint(context.Background(), learner, choiceHint(2))
			if err != nil || got != (RevealedHint{Text: "A person."}) {
				t.Errorf("OpenHint = %+v, %v, want the text %q", got, err, "A person.")
			}
		})
	}
	wg.Wait()

	if stored := f.learners.learners["mint"]; stored.Points != 0 || len(stored.OpenedHints) != 2 {
		t.Errorf("stored %d points and %v, want 0 points and 2 hints", stored.Points, stored.OpenedHints)
	}
}

func TestOpenHintPassesOnStorageFailures(t *testing.T) {
	tests := []struct {
		name string
		fail func(studyFixture)
	}{
		{"lesson", func(f studyFixture) { f.lessons.fails["find by activity"] = true }},
		{"purchase", func(f studyFixture) { f.learners.fails["open hint"] = true }},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			test.fail(f)

			if _, err := f.study.OpenHint(context.Background(), newLearner(), choiceHint(1)); !errors.Is(err, errStorage) {
				t.Errorf("OpenHint error = %v, want %v", err, errStorage)
			}
		})
	}
}
