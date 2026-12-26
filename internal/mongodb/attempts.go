package mongodb

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// AttemptStore keeps the attempts at exams.
type AttemptStore struct {
	collection *mongo.Collection
}

// Attempts returns the storage of attempts.
func (d *Database) Attempts() AttemptStore {
	return AttemptStore{d.database.Collection(attemptsCollection)}
}

type attemptRecord struct {
	ID          string           `bson:"_id"`
	LearnerID   string           `bson:"learnerId"`
	ExamID      string           `bson:"examId"`
	Kind        course.ExamKind  `bson:"kind"`
	TopicID     string           `bson:"topicId"`
	Title       string           `bson:"title"`
	Result      examResultRecord `bson:"result"`
	IsPassed    bool             `bson:"isPassed"`
	SubmittedAt time.Time        `bson:"submittedAt"`
}

type examResultRecord struct {
	Questions []questionResultRecord `bson:"questions"`
	Topics    []topicResultRecord    `bson:"topics"`
}

type questionResultRecord struct {
	ID        string `bson:"id"`
	Story     string `bson:"story"`
	Prompt    string `bson:"prompt"`
	IsCorrect bool   `bson:"isCorrect"`
}

type topicResultRecord struct {
	TopicID string `bson:"topicId"`
	Correct int    `bson:"correct"`
	Total   int    `bson:"total"`
}

func newAttemptRecord(attempt learner.Attempt) attemptRecord {
	result := examResultRecord{
		Questions: []questionResultRecord{},
		Topics:    []topicResultRecord{},
	}
	for _, question := range attempt.Result.Questions {
		result.Questions = append(result.Questions, questionResultRecord(question))
	}
	for _, topic := range attempt.Result.Topics {
		result.Topics = append(result.Topics, topicResultRecord(topic))
	}
	return attemptRecord{
		ID:          attempt.ID,
		LearnerID:   attempt.LearnerID,
		ExamID:      attempt.ExamID,
		Kind:        attempt.Kind,
		TopicID:     attempt.TopicID,
		Title:       attempt.Title,
		Result:      result,
		IsPassed:    attempt.IsPassed,
		SubmittedAt: attempt.SubmittedAt,
	}
}

func (r attemptRecord) attempt() learner.Attempt {
	result := course.ExamResult{
		Questions: []course.QuestionResult{},
		Topics:    []course.TopicResult{},
	}
	for _, question := range r.Result.Questions {
		result.Questions = append(result.Questions, course.QuestionResult(question))
	}
	for _, topic := range r.Result.Topics {
		result.Topics = append(result.Topics, course.TopicResult(topic))
	}
	return learner.Attempt{
		ID:          r.ID,
		LearnerID:   r.LearnerID,
		ExamID:      r.ExamID,
		Kind:        r.Kind,
		TopicID:     r.TopicID,
		Title:       r.Title,
		Result:      result,
		IsPassed:    r.IsPassed,
		SubmittedAt: r.SubmittedAt,
	}
}

// Create adds attempt. It returns learner.ErrAttemptIDTaken, or
// learner.ErrPlacementTaken for a second placement test.
func (s AttemptStore) Create(ctx context.Context, attempt learner.Attempt) error {
	_, err := s.collection.InsertOne(ctx, newAttemptRecord(attempt))
	switch {
	case !mongo.IsDuplicateKeyError(err):
		return err
	case isIDTaken(err):
		return learner.ErrAttemptIDTaken
	default:
		return learner.ErrPlacementTaken
	}
}

// Find returns learner.ErrNotFound when there is no attempt with id.
func (s AttemptStore) Find(ctx context.Context, id string) (learner.Attempt, error) {
	var record attemptRecord
	if err := s.collection.FindOne(ctx, byID(id)).Decode(&record); err != nil {
		return learner.Attempt{}, notFoundIfMissing(err)
	}
	return record.attempt(), nil
}

// gradedAttemptFields are those of an attemptRecord, besides the ID, that make a
// learner.GradedAttempt.
var gradedAttemptFields = bson.D{
	{Key: "examId", Value: 1},
	{Key: "kind", Value: 1},
	{Key: "title", Value: 1},
	{Key: "isPassed", Value: 1},
	{Key: "submittedAt", Value: 1},
	{Key: "result.questions.isCorrect", Value: 1},
	{Key: "result.topics", Value: 1},
}

// ListByLearner returns every attempt of the learner in no particular order.
func (s AttemptStore) ListByLearner(ctx context.Context, learnerID string) ([]learner.GradedAttempt, error) {
	cursor, err := s.collection.Find(ctx, bson.D{{Key: "learnerId", Value: learnerID}}, options.Find().SetProjection(gradedAttemptFields))
	if err != nil {
		return nil, err
	}
	var records []attemptRecord
	if err := cursor.All(ctx, &records); err != nil {
		return nil, err
	}
	attempts := make([]learner.GradedAttempt, len(records))
	for i, record := range records {
		attempts[i] = record.attempt().Graded()
	}
	return attempts, nil
}
