package course

import (
	"context"
	"errors"
)

// Errors that a Store returns.
var (
	// ErrNotFound tells that there is no document with the ID.
	ErrNotFound = errors.New("content does not exist")
	// ErrRevisionChanged tells that the document was changed or deleted since
	// it was read.
	ErrRevisionChanged = errors.New("content was changed meanwhile")
	// ErrIDTaken tells that there is a document with the ID already.
	ErrIDTaken = errors.New("content with this ID exists already")
	// ErrActivityIDTaken tells that another lesson has an activity with the ID.
	ErrActivityIDTaken = errors.New("another lesson has an activity with this ID")
	// ErrOtherExamPublished tells that another exam of the same kind and topic is
	// published.
	ErrOtherExamPublished = errors.New("another exam of this kind and topic is published")
)

// Document is content together with what the site records about it.
type Document[T any] struct {
	ID      string
	Content T
	// Published content is complete and visible to learners. A topic is never
	// marked as published.
	Published bool
	// WasPublished stays set when the content is withdrawn.
	WasPublished bool
	// Revision grows by one with every change.
	Revision int
}

// firstRevision is the revision of a new document.
const firstRevision = 1

// Store keeps the documents of one type of content.
type Store[T any] interface {
	// List returns every document in no particular order. The slice is the
	// caller's, but the content is shared with other callers and must not be
	// changed.
	List(ctx context.Context) ([]Document[T], error)
	// Find returns ErrNotFound when there is no document with id.
	Find(ctx context.Context, id string) (Document[T], error)
	// Create adds nothing and returns ErrIDTaken when there is a document with the
	// ID, or ErrActivityIDTaken when another lesson has one of the activities.
	Create(ctx context.Context, document Document[T]) error
	// Replace stores document with the next revision. It changes nothing and
	// returns ErrRevisionChanged unless document.Revision is the stored one, or
	// ErrActivityIDTaken or ErrOtherExamPublished.
	Replace(ctx context.Context, document Document[T]) error
	// Delete returns ErrRevisionChanged unless revision is the stored one.
	Delete(ctx context.Context, id string, revision int) error
}

// Library is all content of the site.
type Library struct {
	Topics  Store[Topic]
	Lessons Store[Lesson]
	Exams   Store[Exam]
}

func (l Library) listTopicIDs(ctx context.Context) (textSet, error) {
	topics, err := l.Topics.List(ctx)
	if err != nil {
		return nil, err
	}
	ids := textSet{}
	for _, topic := range topics {
		ids.add(topic.ID)
	}
	return ids, nil
}
