package course

import (
	"errors"
	"reflect"
	"strconv"
	"strings"
	"testing"
)

func yesNo() MultipleChoice {
	return MultipleChoice{Options: []Option{{ID: "yes", Text: "Yes", Correct: true}, {ID: "no", Text: "No"}}}
}

func topicExam() Exam {
	return Exam{
		Kind:        TopicExam,
		TopicID:     "design",
		Title:       "Design",
		Instruction: "Answer everything.",
		Badge:       Badge{Name: "Designer"},
		Questions:   []Question{{ID: "one", Prompt: "Is a guest an entity?", Exercise: yesNo()}},
	}
}

func finalExam() Exam {
	exam := topicExam()
	exam.Kind, exam.TopicID = FinalExam, ""
	return exam
}

func placementTest() Exam {
	exam := topicExam()
	exam.Kind, exam.TopicID, exam.Badge = PlacementTest, "", Badge{}
	exam.Questions[0].TopicID = "design"
	return exam
}

func TestExamProblems(t *testing.T) {
	changed := func(exam Exam, change func(*Exam)) Exam {
		change(&exam)
		return exam
	}
	tests := []struct {
		name string
		exam Exam
		want []Problem
	}{
		{"complete topic exam", topicExam(), nil},
		{"complete final exam", finalExam(), nil},
		{"complete placement test", placementTest(), nil},
		{"empty", Exam{}, []Problem{{"kind", Missing}, {"title", Missing}, {"instruction", Missing}, {"questions", TooFew}}},
		{"unknown kind", changed(topicExam(), func(e *Exam) { e.Kind = "QUIZ" }), []Problem{{"kind", Unknown}}},
		{"topic exam without its parts", changed(topicExam(), func(e *Exam) { e.TopicID, e.Badge = "", Badge{} }), []Problem{
			{"topicId", Missing}, {"badge.name", Missing},
		}},
		{"topic exam of an unknown topic", changed(topicExam(), func(e *Exam) { e.TopicID = "gone" }), []Problem{{"topicId", Unknown}}},
		{"topic exam with the topic of a question", changed(topicExam(), func(e *Exam) { e.Questions[0].TopicID = "design" }), []Problem{
			{"questions[0].topicId", Unused},
		}},
		{"final exam without a badge", changed(finalExam(), func(e *Exam) { e.Badge = Badge{} }), []Problem{{"badge.name", Missing}}},
		{"final exam with a topic", changed(finalExam(), func(e *Exam) { e.TopicID = "design" }), []Problem{{"topicId", Unused}}},
		{"placement test with parts of others", changed(placementTest(), func(e *Exam) { e.TopicID, e.Badge.Name = "design", "Starter" }), []Problem{
			{"topicId", Unused}, {"badge.name", Unused},
		}},
		{"placement question without a topic", changed(placementTest(), func(e *Exam) { e.Questions[0].TopicID = "" }), []Problem{{"questions[0].topicId", Missing}}},
		{"placement question of an unknown topic", changed(placementTest(), func(e *Exam) { e.Questions[0].TopicID = "gone" }), []Problem{{"questions[0].topicId", Unknown}}},
		{"empty questions", changed(topicExam(), func(e *Exam) { e.Questions = []Question{{}, {ID: "two", Prompt: "Two?", Exercise: Matching{}}} }), []Problem{
			{"questions[0].id", Missing}, {"questions[0].prompt", Missing}, {"questions[0].exercise", Missing},
			{"questions[1].exercise.pairs", TooFew},
		}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.exam.problems(newTextSet("design")); !reflect.DeepEqual(got, tt.want) {
				t.Errorf("problems() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestExamGrade(t *testing.T) {
	exam := Exam{
		Kind: PlacementTest,
		Questions: []Question{
			{ID: "one", TopicID: "design", Story: "A hotel.", Prompt: "One?", Exercise: yesNo()},
			{ID: "two", TopicID: "keys", Prompt: "Two?", Exercise: yesNo()},
			{ID: "three", TopicID: "design", Prompt: "Three?", Exercise: yesNo()},
		},
	}

	got, err := exam.Grade(map[string]Answer{"one": ChosenOptions{"yes"}, "two": ChosenOptions{"no"}})
	want := ExamResult{
		Questions: []QuestionResult{
			{ID: "one", Story: "A hotel.", Prompt: "One?", IsCorrect: true}, {ID: "two", Prompt: "Two?"}, {ID: "three", Prompt: "Three?"},
		},
		Topics: []TopicResult{{TopicID: "design", Correct: 1, Total: 2}, {TopicID: "keys", Correct: 0, Total: 1}},
	}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("Grade() = %+v, %v, want %+v, nil", got, err, want)
	}
	if got.Correct() != 1 {
		t.Errorf("Correct() = %d, want 1", got.Correct())
	}
}

func TestExamGradeWithoutTopics(t *testing.T) {
	got, err := finalExam().Grade(nil)
	if err != nil || got.Topics != nil {
		t.Errorf("Grade() = %+v, %v, want no topics and no error", got, err)
	}
}

func TestExamGradeUnfitAnswer(t *testing.T) {
	for name, tt := range map[string]struct {
		answers map[string]Answer
		want    string
	}{
		"unfit answer":       {map[string]Answer{"one": ChosenOptions{"maybe"}}, "one"},
		"answer to nothing":  {map[string]Answer{"z": ChosenOptions{"yes"}, "gone": ChosenOptions{"yes"}}, "gone"},
		"no answer recorded": {map[string]Answer{"one": nil}, "one"},
	} {
		t.Run(name, func(t *testing.T) {
			_, err := topicExam().Grade(tt.answers)
			var unfit *UnfitQuestionError
			if !errors.As(err, &unfit) || unfit.QuestionID != tt.want || !errors.Is(err, ErrUnfitAnswer) {
				t.Errorf("Grade() returned %v, want the unfit question %q", err, tt.want)
			} else if !strings.Contains(err.Error(), tt.want) {
				t.Errorf("message %q does not name the question %q", err, tt.want)
			}
		})
	}
}

func TestExamResultPassed(t *testing.T) {
	for _, tt := range []struct {
		correct, total int
		want           bool
	}{{0, 1, false}, {1, 2, true}, {1, 3, false}, {2, 3, true}, {49, 99, false}} {
		t.Run(strconv.Itoa(tt.correct)+" of "+strconv.Itoa(tt.total), func(t *testing.T) {
			result := ExamResult{Questions: make([]QuestionResult, tt.total)}
			for i := range tt.correct {
				result.Questions[i].IsCorrect = true
			}
			if got := result.Passed(); got != tt.want {
				t.Errorf("Passed() = %t, want %t", got, tt.want)
			}
		})
	}
}

func TestTopicResultIsRecommended(t *testing.T) {
	for _, tt := range []struct {
		result TopicResult
		want   bool
	}{
		{TopicResult{Correct: 0, Total: 1}, true}, {TopicResult{Correct: 1, Total: 4}, true},
		{TopicResult{Correct: 3, Total: 10}, false}, {TopicResult{Correct: 1, Total: 1}, false},
	} {
		if got := tt.result.IsRecommended(); got != tt.want {
			t.Errorf("%+v.IsRecommended() = %t, want %t", tt.result, got, tt.want)
		}
	}
}
