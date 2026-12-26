package course

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
)

// Errors that an Editor returns besides those of its Store.
var (
	// ErrTopicInUse tells that a lesson or an exam refers to the topic.
	ErrTopicInUse = errors.New("topic is in use")
	// ErrWasPublished tells that learners can have a badge of the exam.
	ErrWasPublished = errors.New("exam was published")
)

// Editor does the work of admins on one type of content. Content with problems
// is refused with an *IncompleteError.
type Editor[T any] struct {
	store   Store[T]
	library Library
	// problems lists what keeps next from replacing the content of saved, which
	// is the zero Document for new content.
	problems func(next T, saved Document[T], topicIDs textSet) []Problem
	// checkDelete returns an error when document has to stay.
	checkDelete func(ctx context.Context, document Document[T]) error
}

// TopicEditor returns the editor of topics, which are never published.
func (l Library) TopicEditor() *Editor[Topic] {
	return &Editor[Topic]{
		store:       l.Topics,
		library:     l,
		problems:    func(next Topic, _ Document[Topic], _ textSet) []Problem { return next.problems() },
		checkDelete: l.checkTopicUnused,
	}
}

// LessonEditor returns the editor of lessons.
func (l Library) LessonEditor() *Editor[Lesson] {
	return &Editor[Lesson]{
		store:   l.Lessons,
		library: l,
		problems: func(next Lesson, saved Document[Lesson], topicIDs textSet) []Problem {
			if saved.Published {
				return next.problems(topicIDs)
			}
			return next.draftProblems()
		},
		checkDelete: func(context.Context, Document[Lesson]) error { return nil },
	}
}

// ExamEditor returns the editor of exams.
func (l Library) ExamEditor() *Editor[Exam] {
	return &Editor[Exam]{
		store:    l.Exams,
		library:  l,
		problems: Exam.replacementProblems,
		checkDelete: func(_ context.Context, exam Document[Exam]) error {
			if exam.WasPublished {
				return ErrWasPublished
			}
			return nil
		},
	}
}

func (l Library) checkTopicUnused(ctx context.Context, topic Document[Topic]) error {
	lessons, err := l.Lessons.List(ctx)
	if err != nil {
		return err
	}
	for _, lesson := range lessons {
		if lesson.Content.TopicID == topic.ID {
			return fmt.Errorf("%w: lesson %s", ErrTopicInUse, lesson.ID)
		}
	}
	exams, err := l.Exams.List(ctx)
	if err != nil {
		return err
	}
	for _, exam := range exams {
		if exam.Content.refersTo(topic.ID) {
			return fmt.Errorf("%w: exam %s", ErrTopicInUse, exam.ID)
		}
	}
	return nil
}

// List returns every document, with drafts, in no particular order.
func (e *Editor[T]) List(ctx context.Context) ([]Document[T], error) {
	return e.store.List(ctx)
}

// Find returns the document with id, or ErrNotFound.
func (e *Editor[T]) Find(ctx context.Context, id string) (Document[T], error) {
	return e.store.Find(ctx, id)
}

// Create stores content as a draft with a new ID.
func (e *Editor[T]) Create(ctx context.Context, content T) (Document[T], error) {
	if err := e.check(ctx, content, Document[T]{}); err != nil {
		return Document[T]{}, err
	}
	document := Document[T]{
		ID:       rand.Text(),
		Content:  content,
		Revision: firstRevision,
	}
	if err := e.store.Create(ctx, document); err != nil {
		return Document[T]{}, err
	}
	return document, nil
}

// Save replaces the content of a document. Learners see the change at once when
// it is published, so it has to stay complete.
func (e *Editor[T]) Save(ctx context.Context, id string, revision int, content T) (Document[T], error) {
	document, err := e.findRevision(ctx, id, revision)
	if err != nil {
		return Document[T]{}, err
	}
	if err := e.check(ctx, content, document); err != nil {
		return Document[T]{}, err
	}
	document.Content = content
	return e.replace(ctx, document)
}

// Publish shows a complete document to learners.
func (e *Editor[T]) Publish(ctx context.Context, id string, revision int) (Document[T], error) {
	document, err := e.findRevision(ctx, id, revision)
	if err != nil {
		return Document[T]{}, err
	}
	document.Published, document.WasPublished = true, true
	if err := e.check(ctx, document.Content, document); err != nil {
		return Document[T]{}, err
	}
	return e.replace(ctx, document)
}

// Withdraw hides a document from learners.
func (e *Editor[T]) Withdraw(ctx context.Context, id string, revision int) (Document[T], error) {
	document, err := e.findRevision(ctx, id, revision)
	if err != nil {
		return Document[T]{}, err
	}
	document.Published = false
	return e.replace(ctx, document)
}

// Delete removes a document. It returns ErrTopicInUse or ErrWasPublished when
// something still needs it.
func (e *Editor[T]) Delete(ctx context.Context, id string, revision int) error {
	document, err := e.findRevision(ctx, id, revision)
	if err != nil {
		return err
	}
	if err := e.checkDelete(ctx, document); err != nil {
		return err
	}
	return e.store.Delete(ctx, id, revision)
}

// findRevision returns the document that an admin read before.
func (e *Editor[T]) findRevision(ctx context.Context, id string, revision int) (Document[T], error) {
	document, err := e.store.Find(ctx, id)
	if err != nil {
		return Document[T]{}, err
	}
	if document.Revision != revision {
		return Document[T]{}, ErrRevisionChanged
	}
	return document, nil
}

// check returns an *IncompleteError when content cannot replace saved.
func (e *Editor[T]) check(ctx context.Context, content T, saved Document[T]) error {
	topicIDs, err := e.library.listTopicIDs(ctx)
	if err != nil {
		return err
	}
	if problems := e.problems(content, saved, topicIDs); len(problems) > 0 {
		return &IncompleteError{Problems: problems}
	}
	return nil
}

// replace stores document and returns it with its new revision.
func (e *Editor[T]) replace(ctx context.Context, document Document[T]) (Document[T], error) {
	if err := e.store.Replace(ctx, document); err != nil {
		return Document[T]{}, err
	}
	document.Revision++
	return document, nil
}
