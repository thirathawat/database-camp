package course

import (
	"context"
	"errors"
	"maps"
	"reflect"
	"slices"
	"testing"
)

var errStorage = errors.New("storage is down")

// memoryStore keeps documents in memory. An operation named in fails returns
// errStorage.
type memoryStore[T any] struct {
	documents map[string]Document[T]
	fails     map[string]bool
}

func newMemoryStore[T any](documents ...Document[T]) *memoryStore[T] {
	store := &memoryStore[T]{documents: map[string]Document[T]{}, fails: map[string]bool{}}
	for _, document := range documents {
		store.documents[document.ID] = document
	}
	return store
}

func (s *memoryStore[T]) failure(operation string) error {
	if s.fails[operation] {
		return errStorage
	}
	return nil
}

func (s *memoryStore[T]) List(context.Context) ([]Document[T], error) {
	documents := make([]Document[T], 0, len(s.documents))
	for _, id := range slices.Sorted(maps.Keys(s.documents)) {
		documents = append(documents, s.documents[id])
	}
	return documents, s.failure("list")
}

func (s *memoryStore[T]) Find(_ context.Context, id string) (Document[T], error) {
	document, ok := s.documents[id]
	if !ok {
		return document, ErrNotFound
	}
	return document, s.failure("find")
}

func (s *memoryStore[T]) Create(ctx context.Context, document Document[T]) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if _, ok := s.documents[document.ID]; ok {
		return ErrIDTaken
	}
	if s.fails["create "+document.ID] {
		return errStorage
	}
	s.documents[document.ID] = document
	return s.failure("create")
}

func (s *memoryStore[T]) Replace(_ context.Context, document Document[T]) error {
	if s.documents[document.ID].Revision != document.Revision {
		return ErrRevisionChanged
	}
	if err := s.failure("replace"); err != nil {
		return err
	}
	document.Revision++
	s.documents[document.ID] = document
	return nil
}

func (s *memoryStore[T]) Delete(ctx context.Context, id string, revision int) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if s.documents[id].Revision != revision {
		return ErrRevisionChanged
	}
	if err := s.failure("delete"); err != nil {
		return err
	}
	delete(s.documents, id)
	return nil
}

type memoryLibrary struct {
	topics  *memoryStore[Topic]
	lessons *memoryStore[Lesson]
	exams   *memoryStore[Exam]
}

func newMemoryLibrary() memoryLibrary {
	return memoryLibrary{
		topics:  newMemoryStore(Document[Topic]{ID: "design", Content: Topic{Title: "Design"}, Revision: 1}),
		lessons: newMemoryStore[Lesson](),
		exams:   newMemoryStore[Exam](),
	}
}

func (m memoryLibrary) library() Library {
	return Library{Topics: m.topics, Lessons: m.lessons, Exams: m.exams}
}

// problemsIn returns the problems of an *IncompleteError, and nil for any other
// error.
func problemsIn(err error) []Problem {
	var incomplete *IncompleteError
	if errors.As(err, &incomplete) {
		return incomplete.Problems
	}
	return nil
}

func TestEditorCreatesDraft(t *testing.T) {
	memory := newMemoryLibrary()
	created, err := memory.library().LessonEditor().Create(t.Context(), Lesson{Title: "Started"})
	if err != nil {
		t.Fatalf("Create() returned error: %v", err)
	}
	want := Document[Lesson]{ID: created.ID, Content: Lesson{Title: "Started"}, Revision: 1}
	if created.ID == "" || !reflect.DeepEqual(created, want) || !reflect.DeepEqual(memory.lessons.documents[created.ID], want) {
		t.Errorf("Create() = %+v and stored %+v, want %+v", created, memory.lessons.documents[created.ID], want)
	}
}

func TestEditorCreateRefuses(t *testing.T) {
	library := newMemoryLibrary().library()
	_, lessonErr := library.LessonEditor().Create(t.Context(), Lesson{Activities: []Activity{{}}})
	_, examErr := library.ExamEditor().Create(t.Context(), Exam{Questions: []Question{{ID: "one"}, {ID: "one"}}})
	_, topicErr := library.TopicEditor().Create(t.Context(), Topic{Title: " "})
	for name, tt := range map[string]struct {
		err  error
		want []Problem
	}{
		"lesson": {lessonErr, []Problem{{"activities[0].id", Missing}}},
		"exam":   {examErr, []Problem{{"questions[1].id", Repeated}}},
		"topic":  {topicErr, []Problem{{"title", Missing}}},
	} {
		if got := problemsIn(tt.err); !reflect.DeepEqual(got, tt.want) {
			t.Errorf("Create() of a %s returned %v, want the problems %v", name, tt.err, tt.want)
		}
	}
}

func TestIncompleteError(t *testing.T) {
	err := &IncompleteError{Problems: []Problem{{"title", Missing}, {"questions[1].id", Repeated}}}
	if got, want := err.Error(), "content is not complete: title MISSING, questions[1].id REPEATED"; got != want {
		t.Errorf("Error() = %q, want %q", got, want)
	}
}

func TestEditorSave(t *testing.T) {
	published := Document[Lesson]{ID: "hotel", Content: designLesson(), Published: true, WasPublished: true, Revision: 4}
	draft := Document[Lesson]{ID: "hotel", Content: designLesson(), Revision: 4}
	renamed := changedLesson(func(l *Lesson) { l.Title = "Designing a big hotel" })
	untitled := changedLesson(func(l *Lesson) { l.Title = "" })

	t.Run("published", func(t *testing.T) {
		memory := newMemoryLibrary()
		memory.lessons.documents["hotel"] = published
		got, err := memory.library().LessonEditor().Save(t.Context(), "hotel", 4, renamed)
		want := Document[Lesson]{ID: "hotel", Content: renamed, Published: true, WasPublished: true, Revision: 5}
		if err != nil || !reflect.DeepEqual(got, want) || !reflect.DeepEqual(memory.lessons.documents["hotel"], want) {
			t.Errorf("Save() = %+v, %v, want %+v", got, err, want)
		}
	})
	t.Run("published becomes incomplete", func(t *testing.T) {
		memory := newMemoryLibrary()
		memory.lessons.documents["hotel"] = published
		_, err := memory.library().LessonEditor().Save(t.Context(), "hotel", 4, untitled)
		if want := []Problem{{"title", Missing}}; !reflect.DeepEqual(problemsIn(err), want) {
			t.Errorf("Save() returned %v, want the problems %v", err, want)
		}
		if got := memory.lessons.documents["hotel"]; !reflect.DeepEqual(got, published) {
			t.Errorf("Save() stored %+v, want no change", got)
		}
	})
	t.Run("draft stays incomplete", func(t *testing.T) {
		memory := newMemoryLibrary()
		memory.lessons.documents["hotel"] = draft
		if _, err := memory.library().LessonEditor().Save(t.Context(), "hotel", 4, untitled); err != nil {
			t.Errorf("Save() returned error: %v", err)
		}
	})
	t.Run("draft without IDs", func(t *testing.T) {
		memory := newMemoryLibrary()
		memory.lessons.documents["hotel"] = draft
		_, err := memory.library().LessonEditor().Save(t.Context(), "hotel", 4, Lesson{Activities: []Activity{{}}})
		if want := []Problem{{"activities[0].id", Missing}}; !reflect.DeepEqual(problemsIn(err), want) {
			t.Errorf("Save() returned %v, want the problems %v", err, want)
		}
	})
	t.Run("older revision", func(t *testing.T) {
		memory := newMemoryLibrary()
		memory.lessons.documents["hotel"] = draft
		if _, err := memory.library().LessonEditor().Save(t.Context(), "hotel", 3, untitled); !errors.Is(err, ErrRevisionChanged) {
			t.Errorf("Save() returned %v, want %v", err, ErrRevisionChanged)
		}
	})
	t.Run("missing", func(t *testing.T) {
		if _, err := newMemoryLibrary().library().LessonEditor().Save(t.Context(), "gone", 1, untitled); !errors.Is(err, ErrNotFound) {
			t.Errorf("Save() returned %v, want %v", err, ErrNotFound)
		}
	})
}

func TestEditorSaveExamThatWasPublished(t *testing.T) {
	withdrawn := func(exam Exam) Document[Exam] {
		return Document[Exam]{ID: "exam", Content: exam, WasPublished: true, Revision: 1}
	}
	otherTopic := topicExam()
	otherTopic.TopicID = "keys"
	withoutBadge := topicExam()
	withoutBadge.Badge = Badge{}
	formerTopic := topicExam()
	formerTopic.TopicID = "gone"
	finalWithTopic := finalExam()
	finalWithTopic.TopicID = "design"
	testWithTopic := placementTest()
	testWithTopic.TopicID = "design"
	emptyTest := placementTest()
	emptyTest.Questions = nil

	for name, tt := range map[string]struct {
		saved Document[Exam]
		next  Exam
		want  []Problem
	}{
		"another kind and no topic":     {withdrawn(topicExam()), finalExam(), []Problem{{"kind", Locked}, {"topicId", Locked}}},
		"another topic":                 {withdrawn(topicExam()), otherTopic, []Problem{{"topicId", Locked}}},
		"another topic for a gone":      {withdrawn(formerTopic), topicExam(), nil},
		"without a badge":               {withdrawn(topicExam()), withoutBadge, []Problem{{"badge.name", Missing}}},
		"final exam with a topic":       {withdrawn(finalExam()), finalWithTopic, []Problem{{"topicId", Unused}}},
		"placement test with a topic":   {withdrawn(placementTest()), testWithTopic, []Problem{{"topicId", Unused}}},
		"final exam that loses a topic": {withdrawn(finalWithTopic), finalExam(), nil},
		"placement test, no badge":      {withdrawn(placementTest()), emptyTest, nil},
		"published, another kind": {
			Document[Exam]{ID: "exam", Content: topicExam(), Published: true, WasPublished: true, Revision: 1},
			finalExam(), []Problem{{"kind", Locked}, {"topicId", Locked}},
		},
		"published, without a badge": {
			Document[Exam]{ID: "exam", Content: topicExam(), Published: true, WasPublished: true, Revision: 1},
			withoutBadge, []Problem{{"badge.name", Missing}},
		},
		"draft of another kind":      {Document[Exam]{ID: "exam", Content: topicExam(), Revision: 1}, finalExam(), nil},
		"draft that loses its badge": {Document[Exam]{ID: "exam", Content: topicExam(), Revision: 1}, withoutBadge, nil},
	} {
		t.Run(name, func(t *testing.T) {
			memory := newMemoryLibrary()
			memory.topics.documents["keys"] = Document[Topic]{ID: "keys"}
			memory.exams.documents["exam"] = tt.saved
			_, err := memory.library().ExamEditor().Save(t.Context(), "exam", 1, tt.next)
			if !reflect.DeepEqual(problemsIn(err), tt.want) || tt.want == nil && err != nil {
				t.Errorf("Save() returned %v, want the problems %v", err, tt.want)
			}
		})
	}
}

func TestEditorPublish(t *testing.T) {
	memory := newMemoryLibrary()
	memory.lessons.documents["hotel"] = Document[Lesson]{ID: "hotel", Content: designLesson(), Revision: 1}
	editor := memory.library().LessonEditor()

	published, err := editor.Publish(t.Context(), "hotel", 1)
	if want := (Document[Lesson]{ID: "hotel", Content: designLesson(), Published: true, WasPublished: true, Revision: 2}); err != nil || !reflect.DeepEqual(published, want) {
		t.Fatalf("Publish() = %+v, %v, want %+v", published, err, want)
	}
	withdrawn, err := editor.Withdraw(t.Context(), "hotel", 2)
	if want := (Document[Lesson]{ID: "hotel", Content: designLesson(), WasPublished: true, Revision: 3}); err != nil || !reflect.DeepEqual(withdrawn, want) {
		t.Fatalf("Withdraw() = %+v, %v, want %+v", withdrawn, err, want)
	}
	if _, err := editor.Publish(t.Context(), "hotel", 1); !errors.Is(err, ErrRevisionChanged) {
		t.Errorf("Publish() of an older revision returned %v, want %v", err, ErrRevisionChanged)
	}
	if _, err := editor.Withdraw(t.Context(), "gone", 1); !errors.Is(err, ErrNotFound) {
		t.Errorf("Withdraw() of a missing lesson returned %v, want %v", err, ErrNotFound)
	}
}

func TestEditorPublishIncomplete(t *testing.T) {
	memory := newMemoryLibrary()
	memory.exams.documents["exam"] = Document[Exam]{ID: "exam", Content: Exam{Kind: FinalExam}, Revision: 1}
	_, err := memory.library().ExamEditor().Publish(t.Context(), "exam", 1)
	if want := []Problem{{"badge.name", Missing}, {"title", Missing}, {"instruction", Missing}, {"questions", TooFew}}; !reflect.DeepEqual(problemsIn(err), want) {
		t.Errorf("Publish() returned %v, want the problems %v", err, want)
	}
}

func TestEditorDelete(t *testing.T) {
	placement := placementTest()
	for name, tt := range map[string]struct {
		prepare func(memoryLibrary)
		delete  func(context.Context, Library) error
		want    error
	}{
		"lesson that was published": {
			func(m memoryLibrary) {
				m.lessons.documents["x"] = Document[Lesson]{ID: "x", Published: true, WasPublished: true, Revision: 1}
			},
			func(ctx context.Context, l Library) error { return l.LessonEditor().Delete(ctx, "x", 1) }, nil,
		},
		"older revision": {
			func(m memoryLibrary) { m.lessons.documents["x"] = Document[Lesson]{ID: "x", Revision: 2} },
			func(ctx context.Context, l Library) error { return l.LessonEditor().Delete(ctx, "x", 1) }, ErrRevisionChanged,
		},
		"missing": {
			func(memoryLibrary) {},
			func(ctx context.Context, l Library) error { return l.LessonEditor().Delete(ctx, "x", 1) }, ErrNotFound,
		},
		"draft exam": {
			func(m memoryLibrary) { m.exams.documents["x"] = Document[Exam]{ID: "x", Revision: 1} },
			func(ctx context.Context, l Library) error { return l.ExamEditor().Delete(ctx, "x", 1) }, nil,
		},
		"exam that was published": {
			func(m memoryLibrary) {
				m.exams.documents["x"] = Document[Exam]{ID: "x", WasPublished: true, Revision: 1}
			},
			func(ctx context.Context, l Library) error { return l.ExamEditor().Delete(ctx, "x", 1) }, ErrWasPublished,
		},
		"unused topic": {
			func(m memoryLibrary) {
				m.lessons.documents["x"] = Document[Lesson]{ID: "x", Content: Lesson{TopicID: "keys"}}
				m.exams.documents["x"] = Document[Exam]{ID: "x", Content: finalExam()}
			},
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, nil,
		},
		"topic of a lesson": {
			func(m memoryLibrary) {
				m.lessons.documents["x"] = Document[Lesson]{ID: "x", Content: Lesson{TopicID: "design"}}
			},
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, ErrTopicInUse,
		},
		"topic of an exam": {
			func(m memoryLibrary) { m.exams.documents["x"] = Document[Exam]{ID: "x", Content: topicExam()} },
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, ErrTopicInUse,
		},
		"topic of a placement question": {
			func(m memoryLibrary) { m.exams.documents["x"] = Document[Exam]{ID: "x", Content: placement} },
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, ErrTopicInUse,
		},
		"topic while lessons cannot be read": {
			func(m memoryLibrary) { m.lessons.fails["list"] = true },
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, errStorage,
		},
		"topic while exams cannot be read": {
			func(m memoryLibrary) { m.exams.fails["list"] = true },
			func(ctx context.Context, l Library) error { return l.TopicEditor().Delete(ctx, "design", 1) }, errStorage,
		},
	} {
		t.Run(name, func(t *testing.T) {
			memory := newMemoryLibrary()
			tt.prepare(memory)
			before := len(memory.topics.documents) + len(memory.lessons.documents) + len(memory.exams.documents)
			if err := tt.delete(t.Context(), memory.library()); !errors.Is(err, tt.want) {
				t.Errorf("Delete() returned %v, want %v", err, tt.want)
			}
			deleted := before - len(memory.topics.documents) - len(memory.lessons.documents) - len(memory.exams.documents)
			if want := map[bool]int{true: 1, false: 0}[tt.want == nil]; deleted != want {
				t.Errorf("Delete() removed %d documents, want %d", deleted, want)
			}
		})
	}
}

func TestEditorReportsStorageErrors(t *testing.T) {
	for name, tt := range map[string]struct {
		fail func(memoryLibrary)
		run  func(context.Context, *Editor[Lesson]) error
	}{
		"create": {
			func(m memoryLibrary) { m.lessons.fails["create"] = true },
			func(ctx context.Context, e *Editor[Lesson]) error {
				_, err := e.Create(ctx, designLesson())
				return err
			},
		},
		"replace": {
			func(m memoryLibrary) { m.lessons.fails["replace"] = true },
			func(ctx context.Context, e *Editor[Lesson]) error {
				_, err := e.Save(ctx, "hotel", 1, designLesson())
				return err
			},
		},
		"topics": {
			func(m memoryLibrary) { m.topics.fails["list"] = true },
			func(ctx context.Context, e *Editor[Lesson]) error {
				_, err := e.Publish(ctx, "hotel", 1)
				return err
			},
		},
	} {
		t.Run(name, func(t *testing.T) {
			memory := newMemoryLibrary()
			memory.lessons.documents["hotel"] = Document[Lesson]{ID: "hotel", Content: designLesson(), Revision: 1}
			tt.fail(memory)
			if err := tt.run(t.Context(), memory.library().LessonEditor()); !errors.Is(err, errStorage) {
				t.Errorf("%s returned %v, want %v", name, err, errStorage)
			}
		})
	}
}

func TestEditorReads(t *testing.T) {
	editor := newMemoryLibrary().library().TopicEditor()
	documents, err := editor.List(t.Context())
	if err != nil || len(documents) != 1 {
		t.Errorf("List() = %v, %v, want one topic", documents, err)
	}
	document, err := editor.Find(t.Context(), "design")
	if err != nil || document.Content.Title != "Design" {
		t.Errorf("Find() = %v, %v, want the topic", document, err)
	}
}
