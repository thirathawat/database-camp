package mongodb

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"

	"github.com/thirathawat/database-camp/internal/learner"
)

// signInTry is a try to sign in at, in a window of 15 minutes.
func signInTry(addressHash string, at time.Time) learner.SignInTry {
	return learner.SignInTry{AddressHash: addressHash, At: at, Window: 15 * time.Minute}
}

func TestSignInTryStoreKeepsAFixedWindow(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	store := database.SignInTries()
	// The windows end in the future, so that the database removes nothing meanwhile.
	start := time.Now().UTC().Truncate(time.Millisecond)
	add := func(addressHash string, after time.Duration, want int) {
		t.Helper()
		if count, err := store.Add(t.Context(), signInTry(addressHash, start.Add(after))); err != nil || count != want {
			t.Errorf("Add(%s) after %v = %d, %v, want %d", addressHash, after, count, err, want)
		}
	}

	add("mint", 0, 1)
	add("mint", time.Minute, 2)
	add("mint", 15*time.Minute-time.Millisecond, 3)
	add("ton", 2*time.Minute, 1)

	var record struct {
		ExpiresAt time.Time `bson:"expiresAt"`
	}
	err := database.database.Collection(signInTriesCollection).FindOne(t.Context(), bson.D{{Key: "_id", Value: "mint"}}).Decode(&record)
	if want := start.Add(15 * time.Minute); err != nil || !record.ExpiresAt.Equal(want) {
		t.Errorf("window ends at %v, %v, want %v", record.ExpiresAt, err, want)
	}

	// The window is over, and the database has not removed it yet.
	add("mint", 15*time.Minute, 1)
	add("mint", 16*time.Minute, 2)
}

func TestSignInTryStoreForgetsAnAddress(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).SignInTries()
	now := time.Now().UTC().Truncate(time.Millisecond)
	add := func(addressHash string, want int) {
		t.Helper()
		if count, err := store.Add(t.Context(), signInTry(addressHash, now)); err != nil || count != want {
			t.Errorf("Add(%s) = %d, %v, want %d", addressHash, count, err, want)
		}
	}
	add("mint", 1)
	add("mint", 2)
	add("ton", 1)

	for range 2 {
		if err := store.Delete(t.Context(), "mint"); err != nil {
			t.Errorf("Delete() returned error: %v", err)
		}
	}

	add("mint", 1)
	add("ton", 2)
}

func TestSignInTryStoreCountsTriesAtTheSameMoment(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).SignInTries()
	now := time.Now().UTC().Truncate(time.Millisecond)
	counts := make([]int, competitors)

	errs := compete(func(i int) (err error) {
		counts[i], err = store.Add(t.Context(), signInTry("mint", now))
		return err
	})

	slices.Sort(counts)
	if want := []int{1, 2, 3, 4, 5, 6, 7, 8}; errors.Join(errs...) != nil || !slices.Equal(counts, want) {
		t.Errorf("Add() at the same moment = %v, %v, want %v", counts, errors.Join(errs...), want)
	}
}

func TestSignInTryStorePassesOnAFailure(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).SignInTries()
	canceled, cancel := context.WithCancel(t.Context())
	cancel()

	_, err := store.Add(canceled, signInTry("mint", time.Now()))

	if !errors.Is(err, context.Canceled) {
		t.Errorf("Add() with a canceled context returned %v, want %v", err, context.Canceled)
	}
}
