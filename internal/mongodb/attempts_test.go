package mongodb

import (
	"cmp"
	"errors"
	"reflect"
	"slices"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

func topicAttempt(id, learnerID string) learner.Attempt {
	return learner.Attempt{
		ID: id, LearnerID: learnerID, ExamID: "design-exam", Kind: course.TopicExam, TopicID: "design", Title: "ออกแบบ", IsPassed: true,
		Result: course.ExamResult{
			Questions: []course.QuestionResult{{ID: "one", Story: "$story", Prompt: "Which?", IsCorrect: true}, {ID: "two", Prompt: "Why?"}},
			Topics:    []course.TopicResult{},
		},
		SubmittedAt: time.Date(2026, 12, 26, 3, 0, 0, 0, time.UTC),
	}
}

func placementAttempt(id, learnerID string) learner.Attempt {
	return learner.Attempt{
		ID: id, LearnerID: learnerID, ExamID: "placement", Kind: course.PlacementTest, Title: "Start",
		Result: course.ExamResult{
			Questions: []course.QuestionResult{{ID: "one", Prompt: "Which?"}},
			Topics:    []course.TopicResult{{TopicID: "design", Correct: 1, Total: 4}},
		},
		SubmittedAt: time.Date(2026, 12, 25, 3, 0, 0, 0, time.UTC),
	}
}

func TestAttemptStoreKeepsAttempts(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Attempts()
	mine := []learner.Attempt{placementAttempt("a", "mint"), topicAttempt("b", "mint"), topicAttempt("c", "mint")}
	for _, attempt := range append(slices.Clone(mine), topicAttempt("d", "ton")) {
		if err := store.Create(t.Context(), attempt); err != nil {
			t.Fatalf("Create(%s) returned error: %v", attempt.ID, err)
		}
	}

	for _, want := range mine {
		if got, err := store.Find(t.Context(), want.ID); err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("Find(%s) = %+v, %v, want %+v", want.ID, got, err, want)
		}
	}
	if _, err := store.Find(t.Context(), "gone"); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("Find() of nothing returned %v, want %v", err, learner.ErrNotFound)
	}

	got, err := store.ListByLearner(t.Context(), "mint")
	slices.SortFunc(got, func(a, b learner.Attempt) int { return cmp.Compare(a.ID, b.ID) })
	if err != nil || !reflect.DeepEqual(got, mine) {
		t.Errorf("ListByLearner() = %+v, %v, want %+v", got, err, mine)
	}
}

func TestAttemptStoreOnePlacementTest(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Attempts()
	errs := compete(func(i int) error {
		attempt := placementAttempt(string(rune('a'+i)), "mint")
		attempt.ExamID = attempt.ID
		return store.Create(t.Context(), attempt)
	})
	checkOneSucceeded(t, errs, learner.ErrPlacementTaken)
	if err := store.Create(t.Context(), placementAttempt("z", "ton")); err != nil {
		t.Errorf("Create() for another learner returned error: %v", err)
	}
}

func TestAttemptStoreSavesAnIDOnce(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Attempts()
	errs := compete(func(int) error { return store.Create(t.Context(), topicAttempt("a", "mint")) })
	checkOneSucceeded(t, errs, learner.ErrAttemptIDTaken)
}
