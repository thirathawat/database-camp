package mongodb

import (
	"context"
	"fmt"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// SubmissionStore keeps the diagrams that learners review.
type SubmissionStore struct {
	collection *mongo.Collection
}

// Submissions returns the storage of submitted diagrams.
func (d *Database) Submissions() SubmissionStore {
	return SubmissionStore{d.database.Collection(submissionsCollection)}
}

// submissionRecord holds the diagram in the form of coursejson.
type submissionRecord struct {
	ID         string   `bson:"_id"`
	ActivityID string   `bson:"activityId"`
	LearnerID  string   `bson:"learnerId"`
	Diagram    bson.Raw `bson:"diagram"`
}

func (r submissionRecord) submission() (learner.Submission, error) {
	diagram, err := decodeContent[course.Diagram](r.Diagram)
	if err != nil {
		return learner.Submission{}, fmt.Errorf("read submission %s: %w", r.ID, err)
	}
	return learner.Submission{
		ID:         r.ID,
		ActivityID: r.ActivityID,
		LearnerID:  r.LearnerID,
		Diagram:    diagram,
	}, nil
}

// Keep adds submission unless the learner has one for the activity.
func (s SubmissionStore) Keep(ctx context.Context, submission learner.Submission) error {
	diagram, err := encodeContent(submission.Diagram)
	if err != nil {
		return err
	}
	record := submissionRecord{
		ID:         submission.ID,
		ActivityID: submission.ActivityID,
		LearnerID:  submission.LearnerID,
		Diagram:    diagram,
	}
	_, err = s.collection.InsertOne(ctx, record)
	if mongo.IsDuplicateKeyError(err) && !isIDTaken(err) {
		return nil
	}
	return err
}

// Has reports whether the learner has a submission for the activity.
func (s SubmissionStore) Has(ctx context.Context, authorship learner.Authorship) (bool, error) {
	count, err := s.collection.CountDocuments(ctx, bson.D{
		{Key: "activityId", Value: authorship.ActivityID},
		{Key: "learnerId", Value: authorship.LearnerID},
	})
	return count > 0, err
}

// FindOfAnother returns the submission that sought names, or
// learner.ErrNotFound.
func (s SubmissionStore) FindOfAnother(ctx context.Context, sought learner.SoughtSubmission) (learner.Submission, error) {
	var record submissionRecord
	if err := s.collection.FindOne(ctx, append(byID(sought.ID), ofAnother(sought.ReviewScope)...)).Decode(&record); err != nil {
		return learner.Submission{}, notFoundIfMissing(err)
	}
	return record.submission()
}

// FindRandomOfAnother returns any submission within scope, or learner.ErrNotFound.
func (s SubmissionStore) FindRandomOfAnother(ctx context.Context, scope learner.ReviewScope) (learner.Submission, error) {
	cursor, err := s.collection.Aggregate(ctx, mongo.Pipeline{
		{{Key: "$match", Value: ofAnother(scope)}},
		{{Key: "$sample", Value: bson.D{{Key: "size", Value: 1}}}},
	})
	if err != nil {
		return learner.Submission{}, err
	}
	var records []submissionRecord
	if err := cursor.All(ctx, &records); err != nil {
		return learner.Submission{}, err
	}
	if len(records) == 0 {
		return learner.Submission{}, learner.ErrNotFound
	}
	return records[0].submission()
}

func ofAnother(scope learner.ReviewScope) bson.D {
	return bson.D{
		{Key: "activityId", Value: scope.ActivityID},
		{Key: "learnerId", Value: bson.D{{Key: "$ne", Value: scope.ReviewerID}}},
	}
}
