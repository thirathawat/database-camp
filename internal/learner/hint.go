package learner

import (
	"context"
	"errors"
	"slices"

	"github.com/thirathawat/database-camp/internal/course"
)

// Errors of opening a hint.
var (
	// ErrHintChanged tells that the hint has another cost now, or no longer
	// exists.
	ErrHintChanged = errors.New("hint was changed meanwhile")
	// ErrHintOutOfOrder tells that an earlier hint is still closed.
	ErrHintOutOfOrder = errors.New("an earlier hint is closed")
	// ErrHintUnaffordable tells that the points do not cover the cost.
	ErrHintUnaffordable = errors.New("points do not cover the hint")
)

// HintRequest asks to open a hint of an activity.
type HintRequest struct {
	ActivityID string
	HintID     string
	// Cost is what the learner was shown.
	Cost int
}

// RevealedHint is an opened hint.
type RevealedHint struct {
	Text string
	// Points is what the learner has now.
	Points int
}

// OpenHint returns the text of a hint and takes its cost, unless the hint is
// open already. It returns course.ErrNotFound, ErrHintChanged,
// ErrHintOutOfOrder or ErrHintUnaffordable.
func (s *Study) OpenHint(ctx context.Context, learner Learner, request HintRequest) (RevealedHint, error) {
	_, activity, err := s.findPublishedActivity(ctx, request.ActivityID)
	if err != nil {
		return RevealedHint{}, err
	}
	i := slices.IndexFunc(activity.Hints, func(h course.Hint) bool { return h.ID == request.HintID })
	if i < 0 {
		return RevealedHint{}, ErrHintChanged
	}
	hint := activity.Hints[i]
	isOpen := func(h course.Hint) bool { return learner.hasOpened(HintKey{ActivityID: activity.ID, HintID: h.ID}) }
	if isOpen(hint) {
		return RevealedHint{
			Text:   hint.Text,
			Points: learner.Points,
		}, nil
	}
	if hint.Cost != request.Cost {
		return RevealedHint{}, ErrHintChanged
	}
	if slices.ContainsFunc(activity.Hints[:i], func(earlier course.Hint) bool { return !isOpen(earlier) }) {
		return RevealedHint{}, ErrHintOutOfOrder
	}
	points, err := s.progress.OpenHint(ctx, HintPurchase{
		LearnerID: learner.ID,
		Hint: HintKey{
			ActivityID: activity.ID,
			HintID:     hint.ID,
		},
		Cost: hint.Cost,
	})
	if err != nil {
		return RevealedHint{}, err
	}
	return RevealedHint{
		Text:   hint.Text,
		Points: points,
	}, nil
}
