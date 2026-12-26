package course

import (
	"context"
	"errors"
	"fmt"
	"maps"
	"slices"
)

// ErrHasContent tells that the library is not empty.
var ErrHasContent = errors.New("library has content already")

// StartingContent is the content of a new site, by ID.
type StartingContent struct {
	Topics  map[string]Topic
	Lessons map[string]Lesson
	Exams   map[string]Exam
}

// Seed stores and publishes content. It returns ErrHasContent when the library
// is not empty, and writes nothing unless all content is complete. When writing
// fails it removes what it wrote. When publishing fails the rest stay drafts.
func (l Library) Seed(ctx context.Context, content StartingContent) error {
	if err := errors.Join(
		checkEmpty(ctx, "topic", l.Topics), checkEmpty(ctx, "lesson", l.Lessons), checkEmpty(ctx, "exam", l.Exams),
	); err != nil {
		return err
	}
	if err := content.check(); err != nil {
		return err
	}
	if err := l.createDrafts(ctx, content); err != nil {
		return err
	}
	if err := publishAll(ctx, l.LessonEditor(), content.Lessons); err != nil {
		return err
	}
	return publishAll(ctx, l.ExamEditor(), content.Exams)
}

func checkEmpty[T any](ctx context.Context, name string, store Store[T]) error {
	documents, err := store.List(ctx)
	if err != nil {
		return err
	}
	if len(documents) > 0 {
		return fmt.Errorf("%w: %s %s", ErrHasContent, name, documents[0].ID)
	}
	return nil
}

// check returns an error for each incomplete part of the content.
func (c StartingContent) check() error {
	topicIDs := newTextSet(slices.Collect(maps.Keys(c.Topics))...)
	return errors.Join(
		checkAll("topic", c.Topics, Topic.problems),
		checkAll("lesson", c.Lessons, func(lesson Lesson) []Problem { return lesson.problems(topicIDs) }),
		checkAll("exam", c.Exams, func(exam Exam) []Problem { return exam.problems(topicIDs) }),
	)
}

func checkAll[T any](name string, contents map[string]T, problems func(T) []Problem) error {
	var errs []error
	for _, id := range slices.Sorted(maps.Keys(contents)) {
		for _, problem := range problems(contents[id]) {
			errs = append(errs, fmt.Errorf("%s %s: %s %s", name, id, problem.Path, problem.Code))
		}
	}
	return errors.Join(errs...)
}

// createDrafts stores all content or, when that fails, none of it.
func (l Library) createDrafts(ctx context.Context, content StartingContent) error {
	removeTopics, topicErr := createAll(ctx, l.Topics, content.Topics)
	removeLessons, lessonErr := createAll(ctx, l.Lessons, content.Lessons)
	removeExams, examErr := createAll(ctx, l.Exams, content.Exams)
	err := errors.Join(topicErr, lessonErr, examErr)
	if err == nil {
		return nil
	}
	// The drafts are removed even when ctx was canceled.
	ctx = context.WithoutCancel(ctx)
	return errors.Join(err, removeTopics(ctx), removeLessons(ctx), removeExams(ctx))
}

// createAll stores contents as drafts until one fails. The returned function
// removes the stored ones.
func createAll[T any](ctx context.Context, store Store[T], contents map[string]T) (func(context.Context) error, error) {
	var created []string
	removeAll := func(ctx context.Context) error {
		var errs []error
		for _, id := range created {
			// ErrRevisionChanged tells that the last one was not stored after all.
			if err := store.Delete(ctx, id, firstRevision); !errors.Is(err, ErrRevisionChanged) {
				errs = append(errs, err)
			}
		}
		return errors.Join(errs...)
	}
	for _, id := range slices.Sorted(maps.Keys(contents)) {
		err := store.Create(ctx, Document[T]{
			ID:       id,
			Content:  contents[id],
			Revision: firstRevision,
		})
		// Another failed call can still have stored the document.
		if isRefused := errors.Is(err, ErrIDTaken) || errors.Is(err, ErrActivityIDTaken); !isRefused {
			created = append(created, id)
		}
		if err != nil {
			return removeAll, fmt.Errorf("create %s: %w", id, err)
		}
	}
	return removeAll, nil
}

func publishAll[T any](ctx context.Context, editor *Editor[T], contents map[string]T) error {
	for _, id := range slices.Sorted(maps.Keys(contents)) {
		if _, err := editor.Publish(ctx, id, firstRevision); err != nil {
			return fmt.Errorf("publish %s: %w", id, err)
		}
	}
	return nil
}
