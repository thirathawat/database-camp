package mongodb

import (
	"errors"
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

func submission(id, activityID, learnerID string) learner.Submission {
	return learner.Submission{
		ID:         id,
		ActivityID: activityID,
		LearnerID:  learnerID,
		Diagram: course.Diagram{
			Tables:        []course.Table{{Name: "แขก", Columns: []course.Column{{Name: "guest_id", IsPrimaryKey: true}}}},
			Relationships: []course.Relationship{},
		},
	}
}

func storeWithSubmissions(t *testing.T, submissions ...learner.Submission) SubmissionStore {
	t.Helper()
	store := openTestDatabase(t).Submissions()
	for _, submission := range submissions {
		if err := store.Keep(t.Context(), submission); err != nil {
			t.Fatalf("Keep(%s) returned error: %v", submission.ID, err)
		}
	}
	return store
}

func TestSubmissionStoreKeepsTheFirst(t *testing.T) {
	t.Parallel()
	store := storeWithSubmissions(t)
	for _, err := range compete(func(i int) error {
		return store.Keep(t.Context(), submission(string(rune('a'+i)), "draw", "mint"))
	}) {
		if err != nil {
			t.Errorf("Keep() returned error: %v", err)
		}
	}
	found := 0
	for i := range competitors {
		sought := learner.SoughtSubmission{ID: string(rune('a' + i)), ReviewScope: learner.ReviewScope{ActivityID: "draw", ReviewerID: "ton"}}
		if _, err := store.FindOfAnother(t.Context(), sought); err == nil {
			found++
		}
	}
	if found != 1 {
		t.Errorf("%d submissions were kept, want 1", found)
	}
}

func TestSubmissionStoreReportsATakenID(t *testing.T) {
	t.Parallel()
	store := storeWithSubmissions(t, submission("a", "draw", "mint"))
	if err := store.Keep(t.Context(), submission("a", "draw", "ton")); err == nil {
		t.Error("Keep() with the ID of another submission returned no error, although it kept nothing")
	}
}

func TestSubmissionStoreHas(t *testing.T) {
	t.Parallel()
	store := storeWithSubmissions(t, submission("a", "draw", "mint"))
	for authorship, want := range map[learner.Authorship]bool{
		{ActivityID: "draw", LearnerID: "mint"}:  true,
		{ActivityID: "draw", LearnerID: "ton"}:   false,
		{ActivityID: "other", LearnerID: "mint"}: false,
	} {
		if got, err := store.Has(t.Context(), authorship); err != nil || got != want {
			t.Errorf("Has(%+v) = %t, %v, want %t", authorship, got, err, want)
		}
	}
}

func TestSubmissionStoreFindOfAnother(t *testing.T) {
	t.Parallel()
	kept := submission("a", "draw", "mint")
	store := storeWithSubmissions(t, kept)
	byTon := learner.ReviewScope{ActivityID: "draw", ReviewerID: "ton"}
	if got, err := store.FindOfAnother(t.Context(), learner.SoughtSubmission{ID: "a", ReviewScope: byTon}); err != nil || !reflect.DeepEqual(got, kept) {
		t.Errorf("FindOfAnother() = %+v, %v, want %+v", got, err, kept)
	}
	for name, sought := range map[string]learner.SoughtSubmission{
		"unknown ID":       {ID: "b", ReviewScope: byTon},
		"another activity": {ID: "a", ReviewScope: learner.ReviewScope{ActivityID: "other", ReviewerID: "ton"}},
		"the reviewer's":   {ID: "a", ReviewScope: learner.ReviewScope{ActivityID: "draw", ReviewerID: "mint"}},
	} {
		if _, err := store.FindOfAnother(t.Context(), sought); !errors.Is(err, learner.ErrNotFound) {
			t.Errorf("FindOfAnother() with %s returned %v, want %v", name, err, learner.ErrNotFound)
		}
	}
}

func TestSubmissionStoreRandomOfAnother(t *testing.T) {
	t.Parallel()
	store := storeWithSubmissions(t,
		submission("a", "draw", "mint"), submission("b", "draw", "ton"), submission("c", "draw", "fah"), submission("d", "other", "ton"),
	)
	picked := map[string]bool{}
	// Missing one of two equally likely submissions in 50 picks has a chance of
	// one in 2^49.
	for range 50 {
		got, err := store.FindRandomOfAnother(t.Context(), learner.ReviewScope{ActivityID: "draw", ReviewerID: "mint"})
		if err != nil {
			t.Fatalf("FindRandomOfAnother() returned error: %v", err)
		}
		picked[got.ID] = true
	}
	if want := map[string]bool{"b": true, "c": true}; !reflect.DeepEqual(picked, want) {
		t.Errorf("FindRandomOfAnother() picked %v, want %v", picked, want)
	}
	if _, err := store.FindRandomOfAnother(t.Context(), learner.ReviewScope{ActivityID: "other", ReviewerID: "ton"}); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("FindRandomOfAnother() without another returned %v, want %v", err, learner.ErrNotFound)
	}
}
