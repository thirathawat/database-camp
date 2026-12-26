package coursejson

import (
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func TestExamForm(t *testing.T) {
	checkForm(t, readTestdata(t, "exam.json"), course.Exam{
		Kind:        course.TopicExam,
		TopicID:     "design",
		Title:       "Design exam",
		Instruction: "Answer *every* question.",
		Badge:       course.Badge{Name: "Designer"},
		Questions: []course.Question{
			{
				ID:     "entity",
				Prompt: "Which one is an entity?",
				Exercise: course.MultipleChoice{
					Options: []course.Option{{ID: "a", Text: "Guest", Correct: true}, {ID: "b", Text: "Room number"}},
				},
			},
			{
				ID:     "terms",
				Story:  "A hotel.",
				Prompt: "Pair the words.",
				Exercise: course.Matching{
					Pairs:  []course.Pair{{Left: "Relation", Right: "Table"}, {Left: "Attribute", Right: "Column"}},
					Decoys: []string{"Row"},
				},
			},
		},
	})
}

func TestMarshalWritesEveryFieldOfAnExam(t *testing.T) {
	tests := []struct {
		name string
		exam course.Exam
		want string
	}{
		{"empty", course.Exam{}, `{"kind":"","topicId":"","title":"","instruction":"","badge":{"name":""},"questions":[]}`},
		{
			"empty question",
			course.Exam{Questions: []course.Question{{}}},
			`{"kind":"","topicId":"","title":"","instruction":"","badge":{"name":""},"questions":[{"id":"","topicId":"","story":"","prompt":"","exercise":null}]}`,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Marshal(tt.exam)
			if err != nil || string(got) != tt.want {
				t.Errorf("Marshal() = %s, %v, want %s", got, err, tt.want)
			}
		})
	}
}

func TestUnmarshalQuestionWithoutExercise(t *testing.T) {
	for _, data := range []string{`{"questions": [{"id": "one"}]}`, `{"questions": [{"id": "one", "exercise": null}]}`} {
		got, err := Unmarshal[course.Exam]([]byte(data))
		want := []course.Question{{ID: "one"}}
		if err != nil || !reflect.DeepEqual(got.Questions, want) {
			t.Errorf("Unmarshal(%s) questions = %#v, %v, want %#v", data, got.Questions, err, want)
		}
	}
}
