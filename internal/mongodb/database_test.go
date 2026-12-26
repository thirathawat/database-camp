package mongodb

import (
	"cmp"
	"context"
	"crypto/rand"
	"errors"
	"os"
	"slices"
	"sync"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
)

// openTestDatabase returns an empty database that is dropped after the test.
// TEST_MONGODB_URI names the server.
func openTestDatabase(t *testing.T) *Database {
	t.Helper()
	if testing.Short() {
		t.Skip("needs MongoDB")
	}
	uri := cmp.Or(os.Getenv("TEST_MONGODB_URI"), "mongodb://127.0.0.1:27017")
	ctx, cancel := context.WithTimeout(t.Context(), 30*time.Second)
	defer cancel()
	database, err := Open(ctx, uri, "test_"+rand.Text())
	if err != nil {
		t.Fatalf("open %s: %v", uri, err)
	}
	t.Cleanup(func() {
		ctx := context.WithoutCancel(t.Context())
		if err := database.database.Drop(ctx); err != nil {
			t.Errorf("drop the test database: %v", err)
		}
		if err := database.Close(ctx); err != nil {
			t.Errorf("close: %v", err)
		}
	})
	return database
}

// competitors is how many requests a test sends at the same moment.
const competitors = 8

// compete runs action in competitors goroutines and returns their errors.
func compete(action func(i int) error) []error {
	errs := make([]error, competitors)
	var group sync.WaitGroup
	for i := range errs {
		group.Go(func() { errs[i] = action(i) })
	}
	group.Wait()
	return errs
}

// checkOneSucceeded checks that every action but one was refused with refusal.
func checkOneSucceeded(t *testing.T, errs []error, refusal error) {
	t.Helper()
	succeeded := 0
	for _, err := range errs {
		if err == nil {
			succeeded++
		} else if !errors.Is(err, refusal) {
			t.Errorf("a competing action returned %v, want %v", err, refusal)
		}
	}
	if succeeded != 1 {
		t.Errorf("%d competing actions succeeded, want 1", succeeded)
	}
}

func TestCreateIndexesAgain(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	if err := database.createIndexes(t.Context()); err != nil {
		t.Errorf("createIndexes() again returned error: %v", err)
	}
}

func TestExpiredDocumentsAreDeleted(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	for _, collection := range []string{sessionsCollection, signInTriesCollection} {
		indexes, err := database.database.Collection(collection).Indexes().ListSpecifications(t.Context())
		if err != nil {
			t.Fatal(err)
		}
		isDeleted := slices.ContainsFunc(indexes, func(index mongo.IndexSpecification) bool {
			return index.Name == "expiresAt_1" && index.ExpireAfterSeconds != nil && *index.ExpireAfterSeconds == 0
		})
		if !isDeleted {
			t.Errorf("indexes of %s = %+v, want one that deletes documents at expiresAt", collection, indexes)
		}
	}
}

// Without these indexes every read of attempts or of the leaderboard, and every
// use of a password reset, would go through the whole collection, with the same
// results.
func TestFrequentReadsHaveAnIndex(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	for _, tt := range []struct{ collection, want string }{
		{attemptsCollection, "learnerId_1"},
		{learnersCollection, "role_1_points_-1_createdAt_1"},
		{learnersCollection, "passwordReset.tokenHash_1"},
	} {
		indexes, err := database.database.Collection(tt.collection).Indexes().ListSpecifications(t.Context())
		if err != nil {
			t.Fatal(err)
		}
		if !slices.ContainsFunc(indexes, func(index mongo.IndexSpecification) bool { return index.Name == tt.want }) {
			t.Errorf("indexes of %s = %+v, want one named %s", tt.collection, indexes, tt.want)
		}
	}
}

func TestPing(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	if err := database.Ping(t.Context()); err != nil {
		t.Errorf("Ping() returned error: %v", err)
	}
	canceled, cancel := context.WithCancel(t.Context())
	cancel()
	if err := database.Ping(canceled); err == nil {
		t.Error("Ping() with a canceled context returned no error")
	}
}

func TestOpenWithoutServer(t *testing.T) {
	t.Parallel()
	ctx, cancel := context.WithTimeout(t.Context(), 200*time.Millisecond)
	defer cancel()
	if _, err := Open(ctx, "mongodb://127.0.0.1:1", "camp"); err == nil {
		t.Error("Open() returned no error")
	}
	if _, err := Open(ctx, "http://127.0.0.1", "camp"); err == nil {
		t.Error("Open() with another scheme returned no error")
	}
}
