package mongodb

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"

	"github.com/thirathawat/database-camp/internal/learner"
)

// SessionStore keeps sessions. MongoDB deletes them some time after they expire.
type SessionStore struct {
	collection *mongo.Collection
}

// Sessions returns the storage of sessions.
func (d *Database) Sessions() SessionStore {
	return SessionStore{d.database.Collection(sessionsCollection)}
}

type sessionRecord struct {
	TokenHash       string    `bson:"_id"`
	LearnerID       string    `bson:"learnerId"`
	ExpiresAt       time.Time `bson:"expiresAt"`
	PasswordVersion int       `bson:"passwordVersion"`
}

// Create adds session.
func (s SessionStore) Create(ctx context.Context, session learner.Session) error {
	_, err := s.collection.InsertOne(ctx, sessionRecord(session))
	return err
}

// Find returns learner.ErrNotFound when there is no session with the hash.
func (s SessionStore) Find(ctx context.Context, tokenHash string) (learner.Session, error) {
	var record sessionRecord
	if err := s.collection.FindOne(ctx, byID(tokenHash)).Decode(&record); err != nil {
		return learner.Session{}, notFoundIfMissing(err)
	}
	return learner.Session(record), nil
}

// Renew moves the expiry of the session if it still exists.
func (s SessionStore) Renew(ctx context.Context, tokenHash string, expiresAt time.Time) error {
	_, err := s.collection.UpdateOne(ctx, byID(tokenHash), bson.D{{Key: "$set", Value: bson.D{{Key: "expiresAt", Value: expiresAt}}}})
	return err
}

// Delete removes the session if there is one.
func (s SessionStore) Delete(ctx context.Context, tokenHash string) error {
	_, err := s.collection.DeleteOne(ctx, byID(tokenHash))
	return err
}
