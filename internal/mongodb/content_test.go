package mongodb

import (
	"cmp"
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"reflect"
	"slices"
	"sync/atomic"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"

	"github.com/thirathawat/database-camp/internal/course"
)

func choice() course.MultipleChoice {
	return course.MultipleChoice{Options: []course.Option{{ID: "a", Text: "ตาราง", Correct: true}, {ID: "b", Text: "$set"}}}
}

func lessonWith(activityIDs ...string) course.Lesson {
	lesson := course.Lesson{TopicID: "design", Title: "Hotel", Text: "ข้อความ", Position: 2, Activities: []course.Activity{}}
	for _, id := range activityIDs {
		lesson.Activities = append(lesson.Activities, course.Activity{
			ID:       id,
			Title:    "Pick",
			Prompt:   "Which?",
			Points:   10,
			Exercise: choice(),
			Hints:    []course.Hint{{ID: id + "-hint", Text: "Look.", Cost: 5}},
		})
	}
	return lesson
}

func exam(kind course.ExamKind, topicID string) course.Exam {
	return course.Exam{Kind: kind, TopicID: topicID, Title: "Exam", Questions: []course.Question{{ID: "one", Prompt: "Which?", Exercise: choice()}}}
}

func mustCreate[T any](t *testing.T, store course.Store[T], document course.Document[T]) {
	t.Helper()
	if err := store.Create(t.Context(), document); err != nil {
		t.Fatalf("Create(%s) returned error: %v", document.ID, err)
	}
}

func TestStoreKeepsDocuments(t *testing.T) {
	t.Parallel()
	library := openTestDatabase(t).Library()

	topic := course.Document[course.Topic]{ID: "design", Content: course.Topic{Title: "ออกแบบ", Summary: "S", Position: 3}, Revision: 1}
	mustCreate(t, library.Topics, topic)
	if got, err := library.Topics.Find(t.Context(), "design"); err != nil || got != topic {
		t.Errorf("Find() = %+v, %v, want %+v", got, err, topic)
	}

	lessons := []course.Document[course.Lesson]{
		{ID: "a", Content: lessonWith("one"), Published: true, WasPublished: true, Revision: 1},
		{ID: "b", Content: lessonWith("two", "three"), Revision: 1},
	}
	for _, lesson := range lessons {
		mustCreate(t, library.Lessons, lesson)
	}
	got, err := library.Lessons.List(t.Context())
	slices.SortFunc(got, func(a, b course.Document[course.Lesson]) int { return cmp.Compare(a.ID, b.ID) })
	if err != nil || !reflect.DeepEqual(got, lessons) {
		t.Errorf("List() = %+v, %v, want %+v", got, err, lessons)
	}

	if exams, err := library.Exams.List(t.Context()); err != nil || exams == nil || len(exams) != 0 {
		t.Errorf("List() of nothing = %#v, %v, want an empty slice", exams, err)
	}
}

func TestStoreListsTheChangesOfOthers(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	// Another server has a store of its own.
	store, other := database.Library().Lessons, database.Library().Lessons
	list := func() map[string]course.Document[course.Lesson] {
		t.Helper()
		lessons, err := store.List(t.Context())
		if err != nil {
			t.Fatalf("List() returned error: %v", err)
		}
		byID := map[string]course.Document[course.Lesson]{}
		for _, lesson := range lessons {
			byID[lesson.ID] = lesson
		}
		return byID
	}
	kept := course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1}
	changed := course.Document[course.Lesson]{ID: "b", Content: lessonWith("two"), Revision: 1}
	mustCreate(t, other, kept)
	mustCreate(t, other, changed)
	if got, want := list(), map[string]course.Document[course.Lesson]{"a": kept, "b": changed}; !reflect.DeepEqual(got, want) {
		t.Errorf("List() = %+v, want %+v", got, want)
	}

	changed.Content, changed.Published, changed.WasPublished = lessonWith("three"), true, true
	if err := other.Replace(t.Context(), changed); err != nil {
		t.Fatal(err)
	}
	changed.Revision = 2
	if got, want := list(), map[string]course.Document[course.Lesson]{"a": kept, "b": changed}; !reflect.DeepEqual(got, want) {
		t.Errorf("List() after a change = %+v, want %+v", got, want)
	}

	added := course.Document[course.Lesson]{ID: "c", Content: lessonWith("four"), Revision: 1}
	mustCreate(t, other, added)
	if err := other.Delete(t.Context(), "a", 1); err != nil {
		t.Fatal(err)
	}
	if got, want := list(), map[string]course.Document[course.Lesson]{"b": changed, "c": added}; !reflect.DeepEqual(got, want) {
		t.Errorf("List() after one was added and one deleted = %+v, want %+v", got, want)
	}
}

func TestStoreListReadsOnlyWhatChanged(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	store := database.Library().Topics
	for _, id := range []string{"a", "b"} {
		mustCreate(t, store, course.Document[course.Topic]{ID: id, Content: course.Topic{Title: "Old"}, Revision: 1})
	}
	if _, err := store.List(t.Context()); err != nil {
		t.Fatal(err)
	}

	// Nothing on the site changes content without its revision. Here it shows
	// which documents are read again.
	topics := database.database.Collection(topicsCollection)
	if _, err := topics.UpdateMany(t.Context(), bson.D{}, bson.D{{Key: "$set", Value: bson.D{{Key: "content.title", Value: "New"}}}}); err != nil {
		t.Fatal(err)
	}
	if _, err := topics.UpdateOne(t.Context(), byID("b"), bson.D{{Key: "$inc", Value: bson.D{{Key: "revision", Value: 1}}}}); err != nil {
		t.Fatal(err)
	}
	got, err := store.List(t.Context())
	slices.SortFunc(got, func(a, b course.Document[course.Topic]) int { return cmp.Compare(a.ID, b.ID) })
	want := []course.Document[course.Topic]{
		{ID: "a", Content: course.Topic{Title: "Old"}, Revision: 1},
		{ID: "b", Content: course.Topic{Title: "New"}, Revision: 2},
	}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("List() = %+v, %v, want %+v", got, err, want)
	}
}

func TestStoreListDuringChanges(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Topics
	topic := course.Document[course.Topic]{ID: "a", Content: course.Topic{Position: 1}, Revision: 1}
	mustCreate(t, store, topic)

	const lastRevision = 20
	reading, stopReading := context.WithTimeout(t.Context(), 10*time.Second)
	defer stopReading()
	errs := compete(func(i int) error {
		if i == 0 {
			for revision := 1; revision < lastRevision; revision++ {
				next := course.Document[course.Topic]{ID: "a", Content: course.Topic{Position: revision + 1}, Revision: revision}
				if err := store.Replace(t.Context(), next); err != nil {
					stopReading()
					return err
				}
			}
			return nil
		}
		for seen := 0; seen < lastRevision; {
			topics, err := store.List(reading)
			if err != nil {
				return err
			}
			if len(topics) != 1 || topics[0].Revision < seen || topics[0].Content.Position != topics[0].Revision {
				return fmt.Errorf("List() = %+v, want one topic with its revision as position, from revision %d on", topics, seen)
			}
			seen = topics[0].Revision
		}
		return nil
	})
	if err := errors.Join(errs...); err != nil {
		t.Error(err)
	}
}

func TestStoreListDuringDeletions(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Topics
	var isDone atomic.Bool
	errs := compete(func(i int) error {
		if i == 0 {
			defer isDone.Store(true)
			for range 200 {
				id := rand.Text()
				if err := store.Create(t.Context(), course.Document[course.Topic]{ID: id, Revision: 1}); err != nil {
					return err
				}
				if err := store.Delete(t.Context(), id, 1); err != nil {
					return err
				}
			}
			return nil
		}
		for !isDone.Load() {
			topics, err := store.List(t.Context())
			if err != nil {
				return err
			}
			if slices.ContainsFunc(topics, func(topic course.Document[course.Topic]) bool { return topic.ID == "" }) {
				return fmt.Errorf("List() = %+v, want only topics that exist", topics)
			}
		}
		return nil
	})
	if err := errors.Join(errs...); err != nil {
		t.Error(err)
	}
}

func TestStoreReplace(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Lessons
	mustCreate(t, store, course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1})

	next := course.Document[course.Lesson]{ID: "a", Content: lessonWith("two"), Published: true, WasPublished: true, Revision: 1}
	if err := store.Replace(t.Context(), next); err != nil {
		t.Fatalf("Replace() returned error: %v", err)
	}
	next.Revision = 2
	if got, err := store.Find(t.Context(), "a"); err != nil || !reflect.DeepEqual(got, next) {
		t.Errorf("Find() = %+v, %v, want %+v", got, err, next)
	}

	next.Revision = 1
	if err := store.Replace(t.Context(), next); !errors.Is(err, course.ErrRevisionChanged) {
		t.Errorf("Replace() of an older revision returned %v, want %v", err, course.ErrRevisionChanged)
	}
}

func TestStoreReplaceLetsOneAdminWin(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Lessons
	mustCreate(t, store, course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1})

	errs := compete(func(int) error {
		return store.Replace(t.Context(), course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1})
	})
	checkOneSucceeded(t, errs, course.ErrRevisionChanged)
}

func TestStoreDelete(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Lessons
	mustCreate(t, store, course.Document[course.Lesson]{ID: "a", Content: lessonWith(), Revision: 3})

	if err := store.Delete(t.Context(), "a", 2); !errors.Is(err, course.ErrRevisionChanged) {
		t.Errorf("Delete() of an older revision returned %v, want %v", err, course.ErrRevisionChanged)
	}
	if err := store.Delete(t.Context(), "a", 3); err != nil {
		t.Errorf("Delete() returned error: %v", err)
	}
	if _, err := store.Find(t.Context(), "a"); !errors.Is(err, course.ErrNotFound) {
		t.Errorf("Find() returned %v, want %v", err, course.ErrNotFound)
	}
}

func TestStoreIDsAreUnique(t *testing.T) {
	t.Parallel()
	library := openTestDatabase(t).Library()
	topic := course.Document[course.Topic]{ID: "a", Content: course.Topic{Title: "Design"}, Revision: 1}
	lesson := course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1}
	final := course.Document[course.Exam]{ID: "a", Content: exam(course.FinalExam, ""), Published: true, Revision: 1}
	mustCreate(t, library.Topics, topic)
	mustCreate(t, library.Lessons, lesson)
	mustCreate(t, library.Exams, final)

	for name, err := range map[string]error{
		"topic":  library.Topics.Create(t.Context(), topic),
		"lesson": library.Lessons.Create(t.Context(), lesson),
		"exam":   library.Exams.Create(t.Context(), final),
	} {
		if !errors.Is(err, course.ErrIDTaken) {
			t.Errorf("Create() of a second %s with the ID returned %v, want %v", name, err, course.ErrIDTaken)
		}
	}
}

func TestStoreKeepsAnUnexplainedConflict(t *testing.T) {
	t.Parallel()
	conflict := mongo.WriteException{WriteErrors: mongo.WriteErrors{{Code: 11000}}}
	if err := (contentStore[course.Topic]{}).explain(conflict); !mongo.IsDuplicateKeyError(err) {
		t.Errorf("explain() of a conflict without a meaning returned %v, want %v", err, conflict)
	}
}

func TestStoreActivityIDsAreUnique(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Library().Lessons
	mustCreate(t, store, course.Document[course.Lesson]{ID: "a", Content: lessonWith("one"), Revision: 1})
	mustCreate(t, store, course.Document[course.Lesson]{ID: "b", Content: lessonWith(), Revision: 1})
	mustCreate(t, store, course.Document[course.Lesson]{ID: "c", Content: lessonWith(), Revision: 1})

	if err := store.Create(t.Context(), course.Document[course.Lesson]{ID: "d", Content: lessonWith("two", "one"), Revision: 1}); !errors.Is(err, course.ErrActivityIDTaken) {
		t.Errorf("Create() returned %v, want %v", err, course.ErrActivityIDTaken)
	}
	if err := store.Replace(t.Context(), course.Document[course.Lesson]{ID: "b", Content: lessonWith("one"), Revision: 1}); !errors.Is(err, course.ErrActivityIDTaken) {
		t.Errorf("Replace() returned %v, want %v", err, course.ErrActivityIDTaken)
	}
}

func TestStoreOnePublishedExam(t *testing.T) {
	t.Parallel()
	for _, tt := range []struct {
		name          string
		first, second course.Exam
		want          error
	}{
		{"two final exams", exam(course.FinalExam, ""), exam(course.FinalExam, ""), course.ErrOtherExamPublished},
		{"two exams of a topic", exam(course.TopicExam, "design"), exam(course.TopicExam, "design"), course.ErrOtherExamPublished},
		{"exams of two topics", exam(course.TopicExam, "design"), exam(course.TopicExam, "keys"), nil},
		{"two kinds", exam(course.FinalExam, ""), exam(course.PlacementTest, ""), nil},
	} {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			store := openTestDatabase(t).Library().Exams
			mustCreate(t, store, course.Document[course.Exam]{ID: "a", Content: tt.first, Published: true, Revision: 1})
			mustCreate(t, store, course.Document[course.Exam]{ID: "b", Content: tt.second, Revision: 1})
			if err := store.Replace(t.Context(), course.Document[course.Exam]{ID: "b", Content: tt.second, Published: true, Revision: 1}); !errors.Is(err, tt.want) {
				t.Errorf("Replace() returned %v, want %v", err, tt.want)
			}
		})
	}
}

func TestLessonStoreFindPublishedByActivity(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Lessons()
	published := course.Document[course.Lesson]{ID: "a", Content: lessonWith("one", "two"), Published: true, WasPublished: true, Revision: 2}
	mustCreate(t, store, published)
	mustCreate(t, store, course.Document[course.Lesson]{ID: "b", Content: lessonWith("three"), Revision: 1})

	if got, err := store.FindPublishedByActivity(t.Context(), "two"); err != nil || !reflect.DeepEqual(got, published) {
		t.Errorf("FindPublishedByActivity() = %+v, %v, want %+v", got, err, published)
	}
	for _, id := range []string{"three", "four"} {
		if _, err := store.FindPublishedByActivity(t.Context(), id); !errors.Is(err, course.ErrNotFound) {
			t.Errorf("FindPublishedByActivity(%q) returned %v, want %v", id, err, course.ErrNotFound)
		}
	}
}
