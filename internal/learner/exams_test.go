package learner

import (
	"context"
	"errors"
	"reflect"
	"slices"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

type examsFixture struct {
	content
	exams    *Exams
	attempts *memoryAttempts
	clock    *clock
}

func newExamsFixture(attempts ...Attempt) examsFixture {
	f := examsFixture{content: newContent(), attempts: newMemoryAttempts(attempts...), clock: &clock{startTime}}
	f.exams = NewExams(f.topics, f.lessons, f.content.exams, f.attempts, f.clock.now)
	return f
}

func passedAttempt(id, examID string) Attempt {
	return Attempt{ID: id, LearnerID: "mint", ExamID: examID, Kind: course.TopicExam, IsPassed: true}
}

func (f examsFixture) overview(t *testing.T) ExamOverview {
	t.Helper()
	overview, err := f.exams.ReadOverview(context.Background(), newLearner())
	if err != nil {
		t.Fatalf("ReadOverview: %v", err)
	}
	return overview
}

// openness returns the listed exam IDs, each with its openness.
func openness(overview ExamOverview) []string {
	var got []string
	for _, exam := range overview.Exams {
		state := " closed"
		if exam.IsOpen {
			state = " open"
		}
		got = append(got, exam.ID+state)
	}
	return got
}

func TestOverviewOfANewLearner(t *testing.T) {
	f := newExamsFixture()

	got := f.overview(t)

	want := ExamOverview{Exams: []ExamStatus{
		{ID: "placement", Kind: course.PlacementTest, Title: "Where to begin", QuestionCount: 3, IsOpen: true},
		{ID: "design-exam", Kind: course.TopicExam, TopicID: "design", Title: "Designer exam", BadgeName: "Designer", QuestionCount: 2, IsOpen: true},
		{ID: "final", Kind: course.FinalExam, Title: "Final exam", BadgeName: "Graduate", QuestionCount: 1},
	}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("ReadOverview = %+v, want %+v", got, want)
	}
}

func TestOverviewOpensExamsForTheirRules(t *testing.T) {
	keysExam := published("keys-exam", topicExam("keys", "Key keeper"))
	draft := published("draft-exam", topicExam("keys", "Draft"))
	draft.Published = false
	orphan := published("orphan-exam", topicExam("gone", "Orphan"))
	placement := Attempt{ID: "1", LearnerID: "mint", ExamID: "old-placement", Kind: course.PlacementTest}
	failed := Attempt{ID: "2", LearnerID: "mint", ExamID: "keys-exam", Kind: course.TopicExam}
	tests := []struct {
		name     string
		attempts []Attempt
		exams    []course.Document[course.Exam]
		want     []string
	}{
		{"placement test taken, even a replaced one", []Attempt{placement}, nil,
			[]string{"placement closed", "design-exam open", "final closed"}},
		{"every published topic exam passed", []Attempt{passedAttempt("3", "design-exam")}, []course.Document[course.Exam]{draft, orphan},
			[]string{"placement open", "design-exam open", "final open"}},
		{"one topic exam not passed", []Attempt{passedAttempt("3", "design-exam"), failed}, []course.Document[course.Exam]{keysExam},
			[]string{"placement open", "design-exam open", "keys-exam open", "final closed"}},
		{"both topic exams passed", []Attempt{passedAttempt("3", "design-exam"), passedAttempt("4", "keys-exam")}, []course.Document[course.Exam]{keysExam},
			[]string{"placement open", "design-exam open", "keys-exam open", "final open"}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture(test.attempts...)
			f.content.exams.documents = append(f.content.exams.documents, test.exams...)

			if got := openness(f.overview(t)); !slices.Equal(got, test.want) {
				t.Errorf("exams = %v, want %v", got, test.want)
			}
		})
	}
}

func TestFinalExamIsClosedWithoutATopicExam(t *testing.T) {
	f := newExamsFixture(passedAttempt("1", "design-exam"))
	f.content.exams.document("design-exam").Published = false

	if got, want := openness(f.overview(t)), []string{"placement open", "final closed"}; !slices.Equal(got, want) {
		t.Errorf("exams = %v, want %v", got, want)
	}
}

func TestOverviewListsOwnAttemptsNewestFirst(t *testing.T) {
	result := course.ExamResult{Questions: []course.QuestionResult{{ID: "q1", IsCorrect: true}, {ID: "q2"}}}
	placement := Attempt{ID: "1", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest, Title: "Where to begin", Result: result, SubmittedAt: startTime}
	topic := Attempt{ID: "2", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, Title: "Old title", Result: result, IsPassed: true, SubmittedAt: startTime.Add(time.Hour)}
	failed := Attempt{ID: "3", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, Title: "Old title", SubmittedAt: startTime.Add(-time.Hour)}
	f := newExamsFixture(placement, topic, failed, Attempt{ID: "4", LearnerID: "fah"})

	got := f.overview(t)

	isPassed, isFailed := true, false
	want := []AttemptSummary{
		{ID: "2", ExamID: "design-exam", Kind: course.TopicExam, Title: "Old title", SubmittedAt: startTime.Add(time.Hour), CorrectCount: 1, QuestionCount: 2, IsPassed: &isPassed},
		{ID: "1", ExamID: "placement", Kind: course.PlacementTest, Title: "Where to begin", SubmittedAt: startTime, CorrectCount: 1, QuestionCount: 2},
		{ID: "3", ExamID: "design-exam", Kind: course.TopicExam, Title: "Old title", SubmittedAt: startTime.Add(-time.Hour), IsPassed: &isFailed},
	}
	if !reflect.DeepEqual(got.Attempts, want) {
		t.Errorf("attempts = %+v, want %+v", got.Attempts, want)
	}
	if !got.Exams[1].IsPassed || got.Exams[0].IsPassed {
		t.Errorf("exams = %+v, want only the topic exam passed", got.Exams)
	}
}

func TestReadExam(t *testing.T) {
	f := newExamsFixture()

	got, err := f.exams.ReadExam(context.Background(), newLearner(), "design-exam")

	want := OpenExam{
		ID:          "design-exam",
		Kind:        course.TopicExam,
		Title:       "Designer exam",
		Instruction: "Answer all.",
		BadgeName:   "Designer",
		Revision:    2,
		Questions: []OpenQuestion{
			{ID: "q1", Prompt: "Which one?", Exercise: choice().View()},
			{ID: "q2", Story: "A hotel.", Prompt: "Which one now?", Exercise: choice().View()},
		},
	}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ReadExam = %+v, %v, want %+v", got, err, want)
	}
}

// closedExams are the exams that a learner cannot open or submit.
var closedExams = []struct {
	name   string
	examID string
	change func(examsFixture)
	want   error
}{
	{"never existed", "gone", func(examsFixture) {}, course.ErrNotFound},
	{"draft", "design-exam", func(f examsFixture) {
		exam := f.content.exams.document("design-exam")
		exam.Published, exam.WasPublished = false, false
	}, course.ErrNotFound},
	{"withdrawn", "design-exam", func(f examsFixture) { f.content.exams.document("design-exam").Published = false }, ErrExamClosed},
	{"without its topic", "design-exam", func(f examsFixture) { f.topics.documents = f.topics.documents[:1] }, ErrExamClosed},
	{"final exam before its topic exams", "final", func(examsFixture) {}, ErrExamClosed},
	{"placement test taken before", "placement", func(f examsFixture) {
		f.attempts.attempts["old"] = Attempt{ID: "old", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest}
	}, ErrExamClosed},
}

func TestReadExamRefused(t *testing.T) {
	for _, test := range closedExams {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			test.change(f)

			if _, err := f.exams.ReadExam(context.Background(), newLearner(), test.examID); !errors.Is(err, test.want) {
				t.Errorf("ReadExam error = %v, want %v", err, test.want)
			}
		})
	}
}

func TestExamsPassOnStorageFailures(t *testing.T) {
	tests := []struct {
		name string
		fail func(examsFixture)
	}{
		{"topics", func(f examsFixture) { f.topics.fails["list"] = true }},
		{"attempts", func(f examsFixture) { f.attempts.fails["list"] = true }},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			test.fail(f)

			_, listed := f.exams.ReadOverview(context.Background(), newLearner())
			_, opened := f.exams.ReadExam(context.Background(), newLearner(), "design-exam")

			if !errors.Is(listed, errStorage) || !errors.Is(opened, errStorage) {
				t.Errorf("ReadOverview error = %v, ReadExam error = %v, want %v", listed, opened, errStorage)
			}
		})
	}
}
