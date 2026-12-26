package learner

import (
	"context"
	"errors"
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

type studyFixture struct {
	content
	study       *Study
	attempts    *memoryAttempts
	learners    *memoryLearners
	submissions *memorySubmissions
}

func newStudyFixture() studyFixture {
	f := studyFixture{content: newContent(), attempts: newMemoryAttempts(), learners: newMemoryLearners(newLearner()), submissions: newMemorySubmissions()}
	f.study = NewStudy(f.topics, f.lessons, f.exams, f.attempts, f.learners, f.submissions)
	return f
}

func newLearner() Learner {
	return Learner{ID: "mint", Name: "Mint", Role: RoleLearner}
}

func (f studyFixture) coursePage(t *testing.T, learner Learner) CoursePage {
	t.Helper()
	page, err := f.study.ReadCoursePage(context.Background(), learner)
	if err != nil {
		t.Fatalf("ReadCoursePage: %v", err)
	}
	return page
}

func TestCoursePageOfANewLearner(t *testing.T) {
	f := newStudyFixture()

	got := f.coursePage(t, newLearner())

	want := CoursePage{
		Topics: []CourseTopic{
			{
				ID:      "design",
				Title:   "Design",
				Summary: "About design",
				Lessons: []LessonSummary{
					{ID: "hotel", Title: "Designing a hotel", ActivityCount: 3, HasVideo: true},
					{ID: "school", Title: "Designing a school", ActivityCount: 1},
				},
				Exam: &TopicExamStatus{ID: "design-exam"},
			},
			{ID: "keys", Title: "Keys", Summary: "About keys", Lessons: []LessonSummary{{ID: "table", Title: "Tables", ActivityCount: 1}}},
		},
		NextStep: NextStep{Kind: PlacementStep, ID: "placement", Title: "Where to begin"},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("ReadCoursePage = %+v, want %+v", got, want)
	}
}

func TestCoursePageAfterThePlacementTest(t *testing.T) {
	f := newStudyFixture()
	f.attempts.attempts["1"] = Attempt{ID: "1", LearnerID: "mint", ExamID: "old-placement", Kind: course.PlacementTest}

	got := f.coursePage(t, newLearner()).NextStep

	if want := (NextStep{Kind: LessonStep, ID: "hotel", Title: "Designing a hotel"}); got != want {
		t.Errorf("next step = %+v, want %+v", got, want)
	}
}

func TestCoursePageShowsProgress(t *testing.T) {
	f := newStudyFixture()
	f.attempts = newMemoryAttempts(
		Attempt{
			ID:        "1",
			LearnerID: "mint",
			ExamID:    "placement",
			Kind:      course.PlacementTest,
			Result: course.ExamResult{Topics: []course.TopicResult{
				{TopicID: "keys", Correct: 0, Total: 1}, {TopicID: "design", Correct: 1, Total: 1},
			}},
		},
		Attempt{ID: "2", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, IsPassed: true},
		Attempt{ID: "3", LearnerID: "fah", ExamID: "final", Kind: course.FinalExam, IsPassed: true},
	)
	f.study = NewStudy(f.topics, f.lessons, f.exams, f.attempts, f.learners, f.submissions)
	learner := newLearner()
	learner.CompletedActivityIDs = []string{"draw", "school-only", "removed"}

	got := f.coursePage(t, learner)

	design, keys := got.Topics[0], got.Topics[1]
	if design.IsRecommended || !keys.IsRecommended {
		t.Errorf("recommended = %t, %t, want only keys", design.IsRecommended, keys.IsRecommended)
	}
	if design.Lessons[0].CompletedCount != 1 || design.Lessons[1].CompletedCount != 1 || keys.Lessons[0].CompletedCount != 0 {
		t.Errorf("topics = %+v, want one completed in each design lesson and none in keys", got.Topics)
	}
	if want := (&TopicExamStatus{ID: "design-exam", IsPassed: true}); !reflect.DeepEqual(design.Exam, want) {
		t.Errorf("exam = %+v, want %+v", design.Exam, want)
	}
	if want := (NextStep{Kind: LessonStep, ID: "table", Title: "Tables"}); got.NextStep != want {
		t.Errorf("next step = %+v, want %+v", got.NextStep, want)
	}
}

func TestCoursePageLeadsToTheOpenFinalExam(t *testing.T) {
	f := newStudyFixture()
	f.attempts.attempts["1"] = Attempt{ID: "1", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, IsPassed: true}
	learner := newLearner()
	learner.LastLessonID = "hotel"
	learner.CompletedActivityIDs = []string{"choice", "draw", "review", "school-only", "table-only"}

	got := f.coursePage(t, learner)

	if want := (NextStep{Kind: ExamStep, ID: "final", Title: "Final exam"}); got.NextStep != want {
		t.Errorf("next step = %+v, want %+v", got.NextStep, want)
	}
}

func TestCoursePageShowsVisibleContentInOrder(t *testing.T) {
	f := newStudyFixture()
	f.topics.documents = append(f.topics.documents,
		topic("sql", "SQL", 3), topic("norm", "Normalization", 3), topic("norm-2", "Normalization", 3),
		topic("empty", "Empty", 0), topic("drafts", "Drafts", 0))
	draft := published("draft", shortLesson("drafts", "Draft", 1, "draft-only"))
	draft.Published = false
	draftExam := published("draft-exam", topicExam("drafts", "Draft"))
	draftExam.Published = false
	f.lessons.documents = append(f.lessons.documents, draft,
		published("orphan", shortLesson("gone", "Orphan", 1, "orphan-only")),
		published("join-2", shortLesson("sql", "Joins", 2, "join-2-only")),
		published("join", shortLesson("sql", "Joins", 2, "join-only")),
		published("select", shortLesson("sql", "Select", 2, "select-only")),
		published("intro", shortLesson("sql", "Where", 1, "intro-only")))
	f.exams.documents = append(f.exams.documents, draftExam,
		published("norm-exam", topicExam("norm", "Normalizer")),
		published("norm-2-exam", topicExam("norm-2", "Normalizer")))

	got := f.coursePage(t, newLearner())

	var topicIDs, lessonIDs []string
	for _, topic := range got.Topics {
		topicIDs = append(topicIDs, topic.ID)
		for _, lesson := range topic.Lessons {
			lessonIDs = append(lessonIDs, lesson.ID)
		}
	}
	if want := []string{"design", "keys", "norm", "norm-2", "sql"}; !reflect.DeepEqual(topicIDs, want) {
		t.Errorf("topics = %v, want %v", topicIDs, want)
	}
	if want := []string{"hotel", "school", "table", "intro", "join", "join-2", "select"}; !reflect.DeepEqual(lessonIDs, want) {
		t.Errorf("lessons = %v, want %v", lessonIDs, want)
	}
}

func TestCoursePagePassesOnStorageFailures(t *testing.T) {
	tests := []struct {
		name string
		fail func(studyFixture)
	}{
		{"topics", func(f studyFixture) { f.topics.fails["list"] = true }},
		{"lessons", func(f studyFixture) { f.lessons.fails["list"] = true }},
		{"exams", func(f studyFixture) { f.exams.fails["list"] = true }},
		{"attempts", func(f studyFixture) { f.attempts.fails["list"] = true }},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			test.fail(f)

			if _, err := f.study.ReadCoursePage(context.Background(), newLearner()); !errors.Is(err, errStorage) {
				t.Errorf("ReadCoursePage error = %v, want %v", err, errStorage)
			}
		})
	}
}

// missingLessons are the lessons that learners cannot see.
var missingLessons = []struct {
	name string
	hide func(studyFixture)
}{
	{"unknown", func(f studyFixture) { f.lessons.documents = nil }},
	{"draft", func(f studyFixture) { f.lessons.document("hotel").Published = false }},
	{"without its topic", func(f studyFixture) { f.topics.documents = f.topics.documents[:1] }},
}

func TestLesson(t *testing.T) {
	f := newStudyFixture()
	learner := newLearner()
	learner.CompletedActivityIDs = []string{"draw"}
	learner.OpenedHints = []HintKey{{ActivityID: "choice", HintID: "choice-1"}, {ActivityID: "draw", HintID: "choice-2"}}

	got, err := f.study.ReadLesson(context.Background(), learner, "hotel")
	if err != nil {
		t.Fatalf("ReadLesson: %v", err)
	}

	want := LessonPage{
		ID:         "hotel",
		TopicID:    "design",
		TopicTitle: "Design",
		Title:      "Designing a hotel",
		Text:       "A hotel has guests.",
		VideoURL:   "https://example.com/hotel",
		Activities: []LessonActivity{
			{
				ID:       "choice",
				Title:    "Choice",
				Story:    "A small hotel.",
				Prompt:   "What fits?",
				Points:   10,
				Exercise: choice().View(),
				Hints: []LessonHint{
					{ID: "choice-1", Cost: 0, Text: "Look for a noun."},
					{ID: "choice-2", Cost: 20},
					{ID: "choice-3", Cost: 5},
				},
			},
			{ID: "draw", Title: "Draw", Prompt: "Draw it.", Points: 30, IsCompleted: true, Exercise: course.DiagramDesign{Solution: hotel()}.View()},
			{ID: "review", Title: "Review", Prompt: "Find the flaws.", Points: 15, Exercise: course.PeerReviewView{DiagramActivityID: "draw"}},
		},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("ReadLesson = %+v, want %+v", got, want)
	}
}

func TestRememberLesson(t *testing.T) {
	f := newStudyFixture()

	if err := f.study.RememberLesson(context.Background(), newLearner(), "hotel"); err != nil {
		t.Fatalf("RememberLesson: %v", err)
	}

	if got := f.learners.learners["mint"].LastLessonID; got != "hotel" {
		t.Errorf("last lesson = %q, want hotel", got)
	}
}

func TestLessonThatLearnersCannotSee(t *testing.T) {
	for _, test := range missingLessons {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			test.hide(f)

			_, read := f.study.ReadLesson(context.Background(), newLearner(), "hotel")
			remembered := f.study.RememberLesson(context.Background(), newLearner(), "hotel")

			if !errors.Is(read, course.ErrNotFound) || !errors.Is(remembered, course.ErrNotFound) {
				t.Errorf("ReadLesson error = %v, RememberLesson error = %v, want %v", read, remembered, course.ErrNotFound)
			}
			if got := f.learners.learners["mint"].LastLessonID; got != "" {
				t.Errorf("last lesson = %q, want none", got)
			}
		})
	}
}

func TestLessonPassesOnStorageFailures(t *testing.T) {
	tests := []struct {
		name string
		fail func(studyFixture)
	}{
		{"lesson", func(f studyFixture) { f.lessons.fails["find"] = true }},
		{"topics", func(f studyFixture) { f.topics.fails["list"] = true }},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStudyFixture()
			test.fail(f)

			_, read := f.study.ReadLesson(context.Background(), newLearner(), "hotel")
			remembered := f.study.RememberLesson(context.Background(), newLearner(), "hotel")

			if !errors.Is(read, errStorage) || !errors.Is(remembered, errStorage) {
				t.Errorf("ReadLesson error = %v, RememberLesson error = %v, want %v", read, remembered, errStorage)
			}
		})
	}
}

func TestRememberLessonPassesOnAFailedWrite(t *testing.T) {
	f := newStudyFixture()
	f.learners.fails["remember"] = true

	if err := f.study.RememberLesson(context.Background(), newLearner(), "hotel"); !errors.Is(err, errStorage) {
		t.Errorf("RememberLesson error = %v, want %v", err, errStorage)
	}
}
