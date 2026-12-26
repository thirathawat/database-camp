// Package mongodb stores the content and the learners of Database Camp in
// MongoDB. Every rule that competing requests must not break is kept by one
// conditional update or one unique index, so it needs no transactions.
package mongodb

import (
	"context"
	"errors"
	"fmt"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/thirathawat/database-camp/internal/course"
)

// operationTimeout is how long one operation can take, with its retries. It also
// ends operations whose context has no deadline.
const operationTimeout = 10 * time.Second

// Database is a connection to the collections of the site.
type Database struct {
	client   *mongo.Client
	database *mongo.Database
}

// Open connects to the server at uri and prepares the database with name. The
// caller has to close it.
func Open(ctx context.Context, uri, name string) (*Database, error) {
	// A timeout in the URI replaces operationTimeout.
	client, err := mongo.Connect(options.Client().SetTimeout(operationTimeout).ApplyURI(uri))
	if err != nil {
		return nil, fmt.Errorf("connect to MongoDB: %w", err)
	}
	database := &Database{
		client:   client,
		database: client.Database(name),
	}
	if err := database.createIndexes(ctx); err != nil {
		return nil, fmt.Errorf("prepare the database: %w", errors.Join(err, client.Disconnect(ctx)))
	}
	return database, nil
}

// Ping returns an error when the server cannot be reached.
func (d *Database) Ping(ctx context.Context) error {
	return d.client.Ping(ctx, nil)
}

// Close ends the connection. It waits for operations in progress until the
// deadline of ctx, and cuts them off at once when ctx has none.
func (d *Database) Close(ctx context.Context) error {
	return d.client.Disconnect(ctx)
}

const (
	topicsCollection  = "topics"
	lessonsCollection = "lessons"
	examsCollection   = "exams"

	learnersCollection    = "learners"
	sessionsCollection    = "sessions"
	attemptsCollection    = "attempts"
	submissionsCollection = "submissions"
	signInTriesCollection = "signInTries"
)

// createIndexes creates the indexes that do not exist yet.
func (d *Database) createIndexes(ctx context.Context) error {
	indexes := map[string][]mongo.IndexModel{
		lessonsCollection: {{
			Keys:    bson.D{{Key: "content.activities.id", Value: 1}},
			Options: uniqueWhere(bson.D{{Key: "content.activities.id", Value: bson.D{{Key: "$exists", Value: true}}}}),
		}},
		examsCollection: {{
			Keys: bson.D{
				{Key: "content.kind", Value: 1},
				{Key: "content.topicId", Value: 1},
			},
			Options: uniqueWhere(bson.D{{Key: "published", Value: true}}),
		}},
		learnersCollection: {
			{
				Keys:    bson.D{{Key: "email", Value: 1}},
				Options: options.Index().SetUnique(true),
			},
			{Keys: bson.D{
				{Key: "role", Value: 1},
				{Key: "points", Value: -1},
				{Key: "createdAt", Value: 1},
			}},
			{
				Keys:    bson.D{{Key: "passwordReset.tokenHash", Value: 1}},
				Options: options.Index().SetSparse(true),
			},
		},
		attemptsCollection: {
			{Keys: bson.D{{Key: "learnerId", Value: 1}}},
			{
				Keys: bson.D{
					{Key: "learnerId", Value: 1},
					{Key: "kind", Value: 1},
				},
				Options: uniqueWhere(bson.D{{Key: "kind", Value: course.PlacementTest}}),
			},
		},
		sessionsCollection: {{
			Keys:    bson.D{{Key: "expiresAt", Value: 1}},
			Options: options.Index().SetExpireAfterSeconds(0),
		}},
		signInTriesCollection: {{
			Keys:    bson.D{{Key: "expiresAt", Value: 1}},
			Options: options.Index().SetExpireAfterSeconds(0),
		}},
		submissionsCollection: {{
			Keys: bson.D{
				{Key: "activityId", Value: 1},
				{Key: "learnerId", Value: 1},
			},
			Options: options.Index().SetUnique(true),
		}},
	}
	for collection, models := range indexes {
		if _, err := d.database.Collection(collection).Indexes().CreateMany(ctx, models); err != nil {
			return fmt.Errorf("create indexes of %s: %w", collection, err)
		}
	}
	return nil
}

// uniqueWhere returns the options of an index that is unique among the documents
// that match filter.
func uniqueWhere(filter bson.D) *options.IndexOptionsBuilder {
	return options.Index().SetUnique(true).SetPartialFilterExpression(filter)
}
