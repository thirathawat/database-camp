package learner

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"sync"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

var (
	rightOption = course.ChosenOptions{"a"}
	wrongOption = course.ChosenOptions{"b"}
)

// halfRight answers a topic exam with one of its two questions right.
func halfRight(attemptID string) ExamAnswers {
	return ExamAnswers{AttemptID: attemptID, ExamID: "design-exam", Revision: 2, Answers: map[string]course.Answer{"q1": rightOption, "q2": wrongOption}}
}

func placementAnswers(attemptID string, answers map[string]course.Answer) ExamAnswers {
	return ExamAnswers{AttemptID: attemptID, ExamID: "placement", Revision: 2, Answers: answers}
}

func (f examsFixture) submit(t *testing.T, answers ExamAnswers) AttemptResult {
	t.Helper()
	result, err := f.exams.Submit(context.Background(), newLearner(), answers)
	if err != nil {
		t.Fatalf("Submit: %v", err)
	}
	return result
}

func TestSubmitSavesTheResult(t *testing.T) {
	f := newExamsFixture()
	f.clock.time = startTime.Add(time.Minute)

	got := f.submit(t, halfRight("1"))

	isPassed := true
	questions := []course.QuestionResult{
		{ID: "q1", Prompt: "Which one?", IsCorrect: true},
		{ID: "q2", Story: "A hotel.", Prompt: "Which one now?"},
	}
	want := AttemptResult{
		AttemptSummary: AttemptSummary{
			ID:            "1",
			ExamID:        "design-exam",
			Kind:          course.TopicExam,
			Title:         "Designer exam",
			SubmittedAt:   startTime.Add(time.Minute),
			CorrectCount:  1,
			QuestionCount: 2,
			IsPassed:      &isPassed,
		},
		TopicID:   "design",
		BadgeName: "Designer",
		Questions: questions,
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("Submit = %+v, want %+v", got, want)
	}
	wantSaved := Attempt{
		ID:          "1",
		LearnerID:   "mint",
		ExamID:      "design-exam",
		Kind:        course.TopicExam,
		TopicID:     "design",
		Title:       "Designer exam",
		Result:      course.ExamResult{Questions: questions},
		IsPassed:    true,
		SubmittedAt: startTime.Add(time.Minute),
	}
	if saved := f.attempts.attempts["1"]; !reflect.DeepEqual(saved, wantSaved) {
		t.Errorf("saved = %+v, want %+v", saved, wantSaved)
	}
}

func TestSubmitBelowHalfDoesNotPass(t *testing.T) {
	f := newExamsFixture()
	answers := halfRight("1")
	answers.Answers = map[string]course.Answer{"q2": wrongOption}

	got := f.submit(t, answers)

	if got.IsPassed == nil || *got.IsPassed || got.CorrectCount != 0 || f.attempts.attempts["1"].IsPassed {
		t.Errorf("Submit = %+v, want a failed attempt", got)
	}
}

func TestPlacementTestRecommendsTopics(t *testing.T) {
	tests := []struct {
		name    string
		answers map[string]course.Answer
		want    []TopicRef
	}{
		{"nothing right, in the order of the course without the missing topic", nil,
			[]TopicRef{{ID: "design", Title: "Design"}, {ID: "keys", Title: "Keys"}}},
		{"one topic right", map[string]course.Answer{"p1": rightOption, "p3": rightOption},
			[]TopicRef{{ID: "design", Title: "Design"}}},
		{"everything right", map[string]course.Answer{"p1": rightOption, "p2": rightOption, "p3": rightOption}, nil},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()

			got := f.submit(t, placementAnswers("1", test.answers))

			if !reflect.DeepEqual(got.RecommendedTopics, test.want) {
				t.Errorf("recommended = %+v, want %+v", got.RecommendedTopics, test.want)
			}
			if got.IsPassed != nil || got.BadgeName != "" || got.TopicID != "" || f.attempts.attempts["1"].IsPassed {
				t.Errorf("Submit = %+v, want no pass, badge or topic", got)
			}
		})
	}
}

func TestSubmitTheFinalExamOnceItIsOpen(t *testing.T) {
	f := newExamsFixture()
	f.submit(t, halfRight("1"))

	got := f.submit(t, ExamAnswers{AttemptID: "2", ExamID: "final", Revision: 2, Answers: map[string]course.Answer{"q1": rightOption}})

	if got.IsPassed == nil || !*got.IsPassed || got.BadgeName != "Graduate" {
		t.Errorf("Submit = %+v, want the final exam passed", got)
	}
}

func TestSubmitAgainAnswersWithTheSavedAttempt(t *testing.T) {
	tests := []struct {
		name    string
		answers ExamAnswers
		change  func(examsFixture)
	}{
		{"the same request", halfRight("1"), func(examsFixture) {}},
		{"after the exam was edited", halfRight("1"), func(f examsFixture) { f.content.exams.document("design-exam").Revision++ }},
		{"after the exam was withdrawn", halfRight("1"), func(f examsFixture) { f.content.exams.document("design-exam").Published = false }},
		{"a placement test", placementAnswers("1", nil), func(examsFixture) {}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			first := f.submit(t, test.answers)
			test.change(f)
			f.clock.time = startTime.Add(time.Hour)
			again := test.answers
			again.Answers = nil

			got := f.submit(t, again)

			if !reflect.DeepEqual(got, first) || len(f.attempts.attempts) != 1 {
				t.Errorf("Submit again = %+v with %d attempts, want %+v", got, len(f.attempts.attempts), first)
			}
		})
	}
}

func TestAttemptIDOfAnotherAttempt(t *testing.T) {
	tests := []struct {
		name  string
		saved Attempt
	}{
		{"of another learner", Attempt{ID: "1", LearnerID: "fah", ExamID: "design-exam", Kind: course.TopicExam}},
		{"of another exam", Attempt{ID: "1", LearnerID: "mint", ExamID: "keys-exam", Kind: course.TopicExam}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture(test.saved)

			_, before := f.exams.Submit(context.Background(), newLearner(), halfRight("1"))

			g := newExamsFixture()
			g.attempts.beforeCreate = func() { g.attempts.attempts["1"] = test.saved }
			_, meanwhile := g.exams.Submit(context.Background(), newLearner(), halfRight("1"))

			if !errors.Is(before, ErrAttemptIDTaken) || !errors.Is(meanwhile, ErrAttemptIDTaken) {
				t.Errorf("Submit error = %v and %v, want %v", before, meanwhile, ErrAttemptIDTaken)
			}
		})
	}
}

func TestSubmitWhileAnotherRequestSaves(t *testing.T) {
	topic := Attempt{ID: "1", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, Title: "Saved first"}
	placement := Attempt{ID: "1", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest, Title: "Saved first"}
	otherPlacement := Attempt{ID: "other", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest}
	tests := []struct {
		name    string
		answers ExamAnswers
		saved   Attempt
		want    error
	}{
		{"the same attempt", halfRight("1"), topic, nil},
		{"the same placement attempt", placementAnswers("1", nil), placement, nil},
		{"another placement attempt", placementAnswers("1", nil), otherPlacement, ErrExamClosed},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			f.attempts.beforeCreate = func() { f.attempts.attempts[test.saved.ID] = test.saved }

			got, err := f.exams.Submit(context.Background(), newLearner(), test.answers)

			if !errors.Is(err, test.want) {
				t.Fatalf("Submit error = %v, want %v", err, test.want)
			}
			if test.want == nil && got.Title != "Saved first" {
				t.Errorf("Submit = %+v, want the saved attempt", got)
			}
			if len(f.attempts.attempts) != 1 {
				t.Errorf("attempts = %+v, want only the saved one", f.attempts.attempts)
			}
		})
	}
}

func TestAttemptSavedWhileItsRepeatIsRead(t *testing.T) {
	f := newExamsFixture()
	saved := Attempt{ID: "1", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest, Title: "Saved first"}
	f.attempts.afterRead = func() { f.attempts.attempts[saved.ID] = saved }

	got := f.submit(t, placementAnswers(saved.ID, nil))

	if got.Title != saved.Title {
		t.Errorf("Submit = %+v, want the saved attempt", got)
	}
}

func TestSameAttemptAtTheSameMoment(t *testing.T) {
	f := newExamsFixture()
	results := make([]AttemptResult, 8)
	var wg sync.WaitGroup
	for i := range results {
		wg.Go(func() {
			var err error
			if results[i], err = f.exams.Submit(context.Background(), newLearner(), placementAnswers("1", nil)); err != nil {
				t.Errorf("Submit: %v", err)
			}
		})
	}
	wg.Wait()

	for _, result := range results[1:] {
		if !reflect.DeepEqual(result, results[0]) {
			t.Errorf("results differ: %+v and %+v", result, results[0])
		}
	}
	if len(f.attempts.attempts) != 1 {
		t.Errorf("attempts = %+v, want one", f.attempts.attempts)
	}
}

func TestSubmitRefused(t *testing.T) {
	for _, test := range closedExams {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			test.change(f)

			// The revision is another one, to show that a closed exam comes first.
			_, err := f.exams.Submit(context.Background(), newLearner(), ExamAnswers{AttemptID: "1", ExamID: test.examID, Revision: 1})

			if !errors.Is(err, test.want) {
				t.Errorf("Submit error = %v, want %v", err, test.want)
			}
			if _, saved := f.attempts.attempts["1"]; saved {
				t.Error("the attempt was saved")
			}
		})
	}
}

// savedAttempts are count attempts of the learner at several exams, all
// submitted at the same time.
func savedAttempts(learnerID string, count int, at time.Time) []Attempt {
	examIDs := []string{"design-exam", "keys-exam", "final"}
	attempts := make([]Attempt, count)
	for i := range attempts {
		attempts[i] = Attempt{ID: fmt.Sprintf("saved-%d", i), LearnerID: learnerID, ExamID: examIDs[i%len(examIDs)], Kind: course.TopicExam, SubmittedAt: at}
	}
	return attempts
}

func TestSubmitLimitsTheAttemptsOfAnHour(t *testing.T) {
	tests := []struct {
		name    string
		saved   []Attempt
		answers ExamAnswers
		want    error
	}{
		{"twentieth attempt", savedAttempts("mint", 19, startTime), halfRight("1"), nil},
		{"after 20 attempts", savedAttempts("mint", 20, startTime), halfRight("1"), ErrTooManyAttempts},
		{"placement test after 20 attempts", savedAttempts("mint", 20, startTime), placementAnswers("1", nil), ErrTooManyAttempts},
		{"20 attempts just under an hour ago", savedAttempts("mint", 20, startTime.Add(-time.Hour+time.Millisecond)), halfRight("1"), ErrTooManyAttempts},
		{"20 attempts an hour ago", savedAttempts("mint", 20, startTime.Add(-time.Hour)), halfRight("1"), nil},
		{"20 attempts of another learner", savedAttempts("fah", 20, startTime), halfRight("1"), nil},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture(test.saved...)

			_, err := f.exams.Submit(context.Background(), newLearner(), test.answers)

			if !errors.Is(err, test.want) {
				t.Errorf("Submit error = %v, want %v", err, test.want)
			}
			wantSaved := len(test.saved)
			if test.want == nil {
				wantSaved++
			}
			if len(f.attempts.attempts) != wantSaved {
				t.Errorf("%d attempts are saved, want %d", len(f.attempts.attempts), wantSaved)
			}
		})
	}
}

// A lost reply must still lead to the result.
func TestSavedAttemptIsAnsweredOverTheLimit(t *testing.T) {
	f := newExamsFixture(savedAttempts("mint", 19, startTime)...)
	first := f.submit(t, halfRight("1"))

	got := f.submit(t, halfRight("1"))

	if !reflect.DeepEqual(got, first) || len(f.attempts.attempts) != 20 {
		t.Errorf("Submit again = %+v with %d attempts, want %+v with 20", got, len(f.attempts.attempts), first)
	}
}

// The original of a resend can be saved as the last attempt that the limit
// allows, after the attempts were listed. The resend still has to find it.
func TestResendOfTheTwentiethAttemptSavedWhileItIsRead(t *testing.T) {
	f := newExamsFixture(savedAttempts("mint", 19, startTime)...)
	saved := Attempt{ID: "1", LearnerID: "mint", ExamID: "design-exam", Kind: course.TopicExam, Title: "Saved first", SubmittedAt: startTime}
	f.attempts.afterRead = func() { f.attempts.attempts[saved.ID] = saved }

	got := f.submit(t, halfRight(saved.ID))

	if got.Title != saved.Title || len(f.attempts.attempts) != 20 {
		t.Errorf("Submit = %+v with %d attempts, want the saved attempt with 20", got, len(f.attempts.attempts))
	}
}

// The limit protects the load, so it comes before the grading. A changed exam is
// told first: waiting would not make its old answers count.
func TestAttemptLimitAmongTheOtherRefusals(t *testing.T) {
	unfit := halfRight("1")
	unfit.Answers = map[string]course.Answer{"gone": rightOption}
	edited := halfRight("1")
	edited.Revision = 1
	tests := []struct {
		name    string
		answers ExamAnswers
		want    error
	}{
		{"answer that does not fit", unfit, ErrTooManyAttempts},
		{"exam with another revision", edited, ErrExamChanged},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture(savedAttempts("mint", 20, startTime)...)

			if _, err := f.exams.Submit(context.Background(), newLearner(), test.answers); !errors.Is(err, test.want) {
				t.Errorf("Submit error = %v, want %v", err, test.want)
			}
		})
	}
}

func TestSubmitToAnEditedExam(t *testing.T) {
	f := newExamsFixture()
	answers := halfRight("1")
	answers.Revision = 1
	answers.Answers["removed"] = rightOption

	_, err := f.exams.Submit(context.Background(), newLearner(), answers)

	if !errors.Is(err, ErrExamChanged) || len(f.attempts.attempts) != 0 {
		t.Errorf("Submit error = %v with attempts %v, want %v", err, f.attempts.attempts, ErrExamChanged)
	}
}

func TestSubmitAnUnfitAnswer(t *testing.T) {
	f := newExamsFixture()
	answers := halfRight("1")
	answers.Answers["q2"] = course.ChosenOptions{"z"}

	_, err := f.exams.Submit(context.Background(), newLearner(), answers)

	var unfit *course.UnfitQuestionError
	if !errors.As(err, &unfit) || unfit.QuestionID != "q2" || len(f.attempts.attempts) != 0 {
		t.Errorf("Submit error = %v with attempts %v, want question q2 unfit", err, f.attempts.attempts)
	}
}

func TestReadAttemptOfAPlacementTestHasNoBadge(t *testing.T) {
	f := newExamsFixture(Attempt{ID: "1", LearnerID: "mint", ExamID: "placement", Kind: course.PlacementTest})
	withdrawn := f.content.exams.document("placement")
	withdrawn.Published, withdrawn.Content.Badge.Name = false, "Draft badge"

	got, err := f.exams.ReadAttempt(context.Background(), newLearner(), "1")

	if err != nil || got.BadgeName != "" {
		t.Errorf("ReadAttempt = badge %q, %v, want no badge", got.BadgeName, err)
	}
}

func TestReadAttempt(t *testing.T) {
	f := newExamsFixture()
	submitted := f.submit(t, halfRight("1"))
	f.content.exams.document("design-exam").Published = false

	got, err := f.exams.ReadAttempt(context.Background(), newLearner(), "1")
	_, unknown := f.exams.ReadAttempt(context.Background(), newLearner(), "2")
	_, another := f.exams.ReadAttempt(context.Background(), Learner{ID: "fah", Role: RoleAdmin}, "1")

	if err != nil || !reflect.DeepEqual(got, submitted) {
		t.Errorf("ReadAttempt = %+v, %v, want %+v", got, err, submitted)
	}
	if !errors.Is(unknown, ErrNotFound) || !errors.Is(another, ErrNotFound) {
		t.Errorf("unknown: error = %v, of another learner: error = %v, want %v", unknown, another, ErrNotFound)
	}
}

func TestSubmitAndReadPassOnStorageFailures(t *testing.T) {
	submit := func(f examsFixture) error {
		_, err := f.exams.Submit(context.Background(), newLearner(), halfRight("1"))
		return err
	}
	read := func(f examsFixture) error {
		_, err := f.exams.ReadAttempt(context.Background(), newLearner(), "1")
		return err
	}
	tests := []struct {
		name string
		fail func(examsFixture)
		act  func(examsFixture) error
	}{
		{"submit, content", func(f examsFixture) { f.content.exams.fails["list"] = true }, submit},
		{"submit, lookup", func(f examsFixture) { f.attempts.fails["find"] = true }, submit},
		{"submit, saving", func(f examsFixture) { f.attempts.fails["create"] = true }, submit},
		{"submit, second lookup", func(f examsFixture) {
			f.attempts.beforeCreate = func() {
				f.attempts.attempts["1"] = Attempt{ID: "1"}
				f.attempts.fails["find"] = true
			}
		}, submit},
		{"read, attempt", func(f examsFixture) { f.attempts.fails["find"] = true }, read},
		{"read, content", func(f examsFixture) {
			f.attempts.attempts["1"] = Attempt{ID: "1", LearnerID: "mint"}
			f.lessons.fails["list"] = true
		}, read},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newExamsFixture()
			test.fail(f)

			if err := test.act(f); !errors.Is(err, errStorage) {
				t.Errorf("error = %v, want %v", err, errStorage)
			}
		})
	}
}
