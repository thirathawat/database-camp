package mongodb

import (
	"cmp"
	"errors"
	"reflect"
	"slices"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

func topicAttempt(id, learnerID string) learner.Attempt {
	return learner.Attempt{
		ID:        id,
		LearnerID: learnerID,
		ExamID:    "design-exam",
		Kind:      course.TopicExam,
		TopicID:   "design",
		Title:     "ออกแบบ",
		IsPassed:  true,
		Result: course.ExamResult{
			Questions: []course.QuestionResult{{ID: "one", Story: "$story", Prompt: "Which?", IsCorrect: true}, {ID: "two", Prompt: "Why?"}},
			Topics:    []course.TopicResult{},
		},
		SubmittedAt: time.Date(2026, 12, 26, 3, 0, 0, 0, time.UTC),
	}
}

func placementAttempt(id, learnerID string) learner.Attempt {
	return learner.Attempt{
		ID:        id,
		LearnerID: learnerID,
		ExamID:    "placement",
		Kind:      course.PlacementTest,
		Title:     "Start",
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
	attempts := []learner.Attempt{placementAttempt("a", "mint"), topicAttempt("b", "mint")}
	for _, attempt := range attempts {
		if err := store.Create(t.Context(), attempt); err != nil {
			t.Fatalf("Create(%s) returned error: %v", attempt.ID, err)
		}
	}

	for _, want := range attempts {
		if got, err := store.Find(t.Context(), want.ID); err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("Find(%s) = %+v, %v, want %+v", want.ID, got, err, want)
		}
	}
	if _, err := store.Find(t.Context(), "gone"); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("Find() of nothing returned %v, want %v", err, learner.ErrNotFound)
	}
}

// The pages that list attempts read all of a learner's, so the list leaves out
// what they do not use, above all the text of the questions.
func TestAttemptStoreListsOnlyWhatIsRead(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	store := database.Attempts()
	for _, attempt := range []learner.Attempt{placementAttempt("a", "mint"), topicAttempt("b", "mint"), topicAttempt("c", "ton")} {
		if err := store.Create(t.Context(), attempt); err != nil {
			t.Fatalf("Create(%s) returned error: %v", attempt.ID, err)
		}
	}
	// A number where a text belongs cannot be decoded, so the list fails if it
	// fetches any of these.
	unlisted := bson.D{
		{Key: "topicId", Value: 0},
		{Key: "result.questions.$[].id", Value: 0},
		{Key: "result.questions.$[].story", Value: 0},
		{Key: "result.questions.$[].prompt", Value: 0},
	}
	if _, err := database.database.Collection(attemptsCollection).UpdateMany(t.Context(), bson.D{}, bson.D{{Key: "$set", Value: unlisted}}); err != nil {
		t.Fatalf("UpdateMany() returned error: %v", err)
	}

	got, err := store.ListByLearner(t.Context(), "mint")

	slices.SortFunc(got, func(a, b learner.GradedAttempt) int { return cmp.Compare(a.ID, b.ID) })
	want := []learner.GradedAttempt{placementAttempt("a", "mint").Graded(), topicAttempt("b", "mint").Graded()}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ListByLearner() = %+v, %v, want %+v", got, err, want)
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
