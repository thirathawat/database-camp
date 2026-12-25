package course

import (
	"context"
	"errors"
	"strings"
	"testing"
)

func startingContent() StartingContent {
	return StartingContent{
		Topics:  map[string]Topic{"design": {Title: "Design"}},
		Lessons: map[string]Lesson{"hotel": designLesson()},
		Exams:   map[string]Exam{"design-exam": topicExam(), "final": finalExam()},
	}
}

func emptyLibrary() memoryLibrary {
	return memoryLibrary{newMemoryStore[Topic](), newMemoryStore[Lesson](), newMemoryStore[Exam]()}
}

func (m memoryLibrary) size() int {
	return len(m.topics.documents) + len(m.lessons.documents) + len(m.exams.documents)
}

func TestSeed(t *testing.T) {
	memory := emptyLibrary()
	if err := memory.library().Seed(t.Context(), startingContent()); err != nil {
		t.Fatalf("Seed() returned error: %v", err)
	}
	if memory.size() != 4 {
		t.Errorf("Seed() wrote %d documents, want 4", memory.size())
	}
	for id, document := range memory.lessons.documents {
		if !document.Published {
			t.Errorf("Seed() left lesson %s as a draft", id)
		}
	}
	for id, document := range memory.exams.documents {
		if !document.Published {
			t.Errorf("Seed() left exam %s as a draft", id)
		}
	}
}

func TestSeedChecksEverythingFirst(t *testing.T) {
	content := startingContent()
	content.Topics["empty"] = Topic{}
	content.Lessons["empty"] = Lesson{TopicID: "design", Title: "Empty", Text: "Empty"}
	content.Exams["lost"] = Exam{Kind: FinalExam, Title: "Lost", Instruction: "Go.", Questions: topicExam().Questions}
	memory := emptyLibrary()

	err := memory.library().Seed(t.Context(), content)
	for _, want := range []string{"topic empty: title MISSING", "lesson empty: activities TOO_FEW", "exam lost: badge.name MISSING"} {
		if err == nil || !strings.Contains(err.Error(), want) {
			t.Errorf("Seed() returned %v, want it to name %q", err, want)
		}
	}
	if memory.size() != 0 {
		t.Errorf("Seed() wrote %d documents, want none", memory.size())
	}
}

func TestSeedNeedsAnEmptyDatabase(t *testing.T) {
	for name, tt := range map[string]struct {
		prepare func(memoryLibrary)
		want    string
	}{
		"topic":  {func(m memoryLibrary) { m.topics.documents["x"] = Document[Topic]{ID: "x"} }, "topic x"},
		"lesson": {func(m memoryLibrary) { m.lessons.documents["x"] = Document[Lesson]{ID: "x"} }, "lesson x"},
		"exam":   {func(m memoryLibrary) { m.exams.documents["x"] = Document[Exam]{ID: "x"} }, "exam x"},
	} {
		t.Run(name, func(t *testing.T) {
			memory := emptyLibrary()
			tt.prepare(memory)
			err := memory.library().Seed(t.Context(), startingContent())
			if !errors.Is(err, ErrHasContent) || !strings.Contains(err.Error(), tt.want) {
				t.Errorf("Seed() returned %v, want %v with %q", err, ErrHasContent, tt.want)
			}
			if memory.size() != 1 {
				t.Errorf("Seed() left %d documents, want 1", memory.size())
			}
		})
	}
}

func TestSeedReportsStorageErrors(t *testing.T) {
	for name, tt := range map[string]struct {
		fail func(memoryLibrary)
		left int
	}{
		"reading topics":       {func(m memoryLibrary) { m.topics.fails["list"] = true }, 0},
		"reading lessons":      {func(m memoryLibrary) { m.lessons.fails["list"] = true }, 0},
		"reading exams":        {func(m memoryLibrary) { m.exams.fails["list"] = true }, 0},
		"writing a topic":      {func(m memoryLibrary) { m.topics.fails["create design"] = true }, 0},
		"writing a lesson":     {func(m memoryLibrary) { m.lessons.fails["create hotel"] = true }, 0},
		"writing an exam":      {func(m memoryLibrary) { m.exams.fails["create final"] = true }, 0},
		"no reply to writing":  {func(m memoryLibrary) { m.lessons.fails["create"] = true }, 0},
		"publishing a lesson":  {func(m memoryLibrary) { m.lessons.fails["replace"] = true }, 4},
		"publishing an exam":   {func(m memoryLibrary) { m.exams.fails["replace"] = true }, 4},
		"writing and removing": {func(m memoryLibrary) { m.exams.fails["create final"], m.lessons.fails["delete"] = true, true }, 1},
	} {
		t.Run(name, func(t *testing.T) {
			memory := emptyLibrary()
			tt.fail(memory)
			if err := memory.library().Seed(t.Context(), startingContent()); !errors.Is(err, errStorage) {
				t.Errorf("Seed() returned %v, want %v", err, errStorage)
			}
			if memory.size() != tt.left {
				t.Errorf("Seed() left %d documents, want %d", memory.size(), tt.left)
			}
		})
	}
}

func TestSeedKeepsExamsAsDraftsWhenALessonFails(t *testing.T) {
	memory := emptyLibrary()
	memory.lessons.fails["replace"] = true
	if err := memory.library().Seed(t.Context(), startingContent()); !errors.Is(err, errStorage) {
		t.Errorf("Seed() returned %v, want %v", err, errStorage)
	}
	for id, document := range memory.exams.documents {
		if document.Published {
			t.Errorf("Seed() published exam %s without its lessons", id)
		}
	}
}

// rivalStore refuses every lesson, because someone else has just written it.
type rivalStore struct {
	*memoryStore[Lesson]

	refusal error
}

func (s rivalStore) Create(_ context.Context, document Document[Lesson]) error {
	s.documents[document.ID] = document
	return s.refusal
}

func TestSeedKeepsWhatAnotherSeedWrote(t *testing.T) {
	for _, refusal := range []error{ErrIDTaken, ErrActivityIDTaken} {
		t.Run(refusal.Error(), func(t *testing.T) {
			memory := emptyLibrary()
			library := memory.library()
			library.Lessons = rivalStore{memory.lessons, refusal}
			if err := library.Seed(t.Context(), startingContent()); !errors.Is(err, refusal) {
				t.Errorf("Seed() returned %v, want %v", err, refusal)
			}
			if memory.size() != 1 || len(memory.lessons.documents) != 1 {
				t.Errorf("Seed() left %d documents with %d lessons, want only the lesson of the other seed", memory.size(), len(memory.lessons.documents))
			}
		})
	}
}

// cancelStore cancels a context when a lesson is written.
type cancelStore struct {
	*memoryStore[Lesson]

	cancel context.CancelFunc
}

func (s cancelStore) Create(ctx context.Context, document Document[Lesson]) error {
	err := s.memoryStore.Create(ctx, document)
	s.cancel()
	return err
}

func TestSeedRemovesWhatItWroteWhenInterrupted(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	memory := emptyLibrary()
	library := memory.library()
	library.Lessons = cancelStore{memory.lessons, cancel}

	if err := library.Seed(ctx, startingContent()); !errors.Is(err, context.Canceled) {
		t.Errorf("Seed() returned %v, want %v", err, context.Canceled)
	}
	if memory.size() != 0 {
		t.Errorf("Seed() left %d documents, want none", memory.size())
	}
}
