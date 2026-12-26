package mongodb

import (
	"errors"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/learner"
)

func TestSessionStore(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Sessions()
	session := learner.Session{
		TokenHash:       "hash",
		LearnerID:       "mint",
		ExpiresAt:       time.Now().Add(time.Hour).UTC().Truncate(time.Millisecond),
		PasswordVersion: 3,
	}
	if err := store.Create(t.Context(), session); err != nil {
		t.Fatalf("Create() returned error: %v", err)
	}
	if got, err := store.Find(t.Context(), "hash"); err != nil || got != session {
		t.Errorf("Find() = %+v, %v, want %+v", got, err, session)
	}

	session.ExpiresAt = session.ExpiresAt.Add(time.Hour)
	if err := store.Renew(t.Context(), "hash", session.ExpiresAt); err != nil {
		t.Errorf("Renew() returned error: %v", err)
	}
	if got, err := store.Find(t.Context(), "hash"); err != nil || got != session {
		t.Errorf("Find() of a renewed session = %+v, %v, want %+v", got, err, session)
	}

	for range 2 {
		if err := store.Delete(t.Context(), "hash"); err != nil {
			t.Errorf("Delete() returned error: %v", err)
		}
	}
	if err := store.Renew(t.Context(), "hash", session.ExpiresAt); err != nil {
		t.Errorf("Renew() of a deleted session returned error: %v", err)
	}
	if got, err := store.Find(t.Context(), "hash"); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("Find() of a deleted session = %+v, %v, want %v", got, err, learner.ErrNotFound)
	}
}
