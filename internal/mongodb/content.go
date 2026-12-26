package mongodb

import (
	"context"
	"errors"
	"fmt"
	"slices"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
)

// Library returns the storage of topics, lessons and exams.
func (d *Database) Library() course.Library {
	return course.Library{
		Topics:  contentStore[course.Topic]{collection: d.database.Collection(topicsCollection)},
		Lessons: d.Lessons(),
		Exams: contentStore[course.Exam]{
			collection:   d.database.Collection(examsCollection),
			errDuplicate: course.ErrOtherExamPublished,
		},
	}
}

// LessonStore keeps lessons.
type LessonStore struct {
	contentStore[course.Lesson]
}

// Lessons returns the storage of lessons.
func (d *Database) Lessons() LessonStore {
	return LessonStore{contentStore[course.Lesson]{
		collection:   d.database.Collection(lessonsCollection),
		errDuplicate: course.ErrActivityIDTaken,
	}}
}

// FindPublishedByActivity returns the published lesson that has the activity, or
// course.ErrNotFound.
func (s LessonStore) FindPublishedByActivity(ctx context.Context, activityID string) (course.Document[course.Lesson], error) {
	return s.findOne(ctx, bson.D{
		{Key: "content.activities.id", Value: activityID},
		{Key: "published", Value: true},
	})
}

// contentStore is the course.Store of one collection.
type contentStore[T coursejson.Content] struct {
	collection *mongo.Collection
	// errDuplicate is what a conflict with the unique index on the content means.
	// Topics have no such index.
	errDuplicate error
}

// contentRecord is a stored course.Document. Its content has the form of
// coursejson.
type contentRecord struct {
	ID           string   `bson:"_id"`
	Published    bool     `bson:"published"`
	WasPublished bool     `bson:"wasPublished"`
	Revision     int      `bson:"revision"`
	Content      bson.Raw `bson:"content"`
}

func newContentRecord[T coursejson.Content](document course.Document[T]) (contentRecord, error) {
	content, err := encodeContent(document.Content)
	if err != nil {
		return contentRecord{}, err
	}
	return contentRecord{
		ID:           document.ID,
		Published:    document.Published,
		WasPublished: document.WasPublished,
		Revision:     document.Revision,
		Content:      content,
	}, nil
}

func readDocument[T coursejson.Content](record contentRecord) (course.Document[T], error) {
	content, err := decodeContent[T](record.Content)
	if err != nil {
		return course.Document[T]{}, fmt.Errorf("read %s: %w", record.ID, err)
	}
	return course.Document[T]{
		ID:           record.ID,
		Content:      content,
		Published:    record.Published,
		WasPublished: record.WasPublished,
		Revision:     record.Revision,
	}, nil
}

// encodeContent goes through JSON, because the driver cannot decode an interface
// such as an exercise.
func encodeContent[T coursejson.Content](content T) (bson.Raw, error) {
	form, err := coursejson.Marshal(content)
	if err != nil {
		return nil, err
	}
	var raw bson.Raw
	if err := bson.UnmarshalExtJSON(form, false, &raw); err != nil {
		return nil, fmt.Errorf("convert to BSON: %w", err)
	}
	return raw, nil
}

func decodeContent[T coursejson.Content](raw bson.Raw) (T, error) {
	form, err := bson.MarshalExtJSON(raw, false, false)
	if err != nil {
		var none T
		return none, fmt.Errorf("convert from BSON: %w", err)
	}
	return coursejson.Unmarshal[T](form)
}

// List returns every document in no particular order.
func (s contentStore[T]) List(ctx context.Context) ([]course.Document[T], error) {
	cursor, err := s.collection.Find(ctx, bson.D{})
	if err != nil {
		return nil, err
	}
	var records []contentRecord
	if err := cursor.All(ctx, &records); err != nil {
		return nil, err
	}
	documents := make([]course.Document[T], len(records))
	for i, record := range records {
		if documents[i], err = readDocument[T](record); err != nil {
			return nil, err
		}
	}
	return documents, nil
}

// Find returns course.ErrNotFound when there is no document with id.
func (s contentStore[T]) Find(ctx context.Context, id string) (course.Document[T], error) {
	return s.findOne(ctx, byID(id))
}

func (s contentStore[T]) findOne(ctx context.Context, filter bson.D) (course.Document[T], error) {
	var record contentRecord
	err := s.collection.FindOne(ctx, filter).Decode(&record)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return course.Document[T]{}, course.ErrNotFound
	}
	if err != nil {
		return course.Document[T]{}, err
	}
	return readDocument[T](record)
}

// Create stores a new document.
func (s contentStore[T]) Create(ctx context.Context, document course.Document[T]) error {
	record, err := newContentRecord(document)
	if err != nil {
		return err
	}
	_, err = s.collection.InsertOne(ctx, record)
	return s.explain(err)
}

// Replace stores document with the next revision when its revision is the stored
// one.
func (s contentStore[T]) Replace(ctx context.Context, document course.Document[T]) error {
	filter := byRevision(document.ID, document.Revision)
	document.Revision++
	record, err := newContentRecord(document)
	if err != nil {
		return err
	}
	result, err := s.collection.ReplaceOne(ctx, filter, record)
	if err != nil {
		return s.explain(err)
	}
	if result.MatchedCount == 0 {
		return course.ErrRevisionChanged
	}
	return nil
}

// Delete removes the document with id when revision is the stored one.
func (s contentStore[T]) Delete(ctx context.Context, id string, revision int) error {
	result, err := s.collection.DeleteOne(ctx, byRevision(id, revision))
	if err != nil {
		return err
	}
	if result.DeletedCount == 0 {
		return course.ErrRevisionChanged
	}
	return nil
}

// explain returns what a conflict with a unique index means.
func (s contentStore[T]) explain(err error) error {
	switch {
	case !mongo.IsDuplicateKeyError(err):
		return err
	case isIDTaken(err):
		return course.ErrIDTaken
	case s.errDuplicate != nil:
		return s.errDuplicate
	default:
		return err
	}
}

// isIDTaken reports whether a write was refused because another document of the
// collection has the ID.
func isIDTaken(err error) bool {
	var refused mongo.WriteException
	if !errors.As(err, &refused) {
		return false
	}
	return slices.ContainsFunc(refused.WriteErrors, func(e mongo.WriteError) bool {
		_, err := e.Raw.LookupErr("keyPattern", "_id")
		return err == nil
	})
}

func byID(id string) bson.D {
	return bson.D{{Key: "_id", Value: id}}
}

func byRevision(id string, revision int) bson.D {
	return bson.D{
		{Key: "_id", Value: id},
		{Key: "revision", Value: revision},
	}
}
