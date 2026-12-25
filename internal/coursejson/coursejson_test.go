package coursejson

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func readTestdata(t *testing.T, name string) []byte {
	t.Helper()
	data, err := os.ReadFile("testdata/" + name)
	if err != nil {
		t.Fatal(err)
	}
	return data
}

// jsonValue returns data as maps and slices, so that the order of fields and
// the space between them do not count.
func jsonValue(t *testing.T, data []byte) any {
	t.Helper()
	var value any
	if err := json.Unmarshal(data, &value); err != nil {
		t.Fatalf("%s is not JSON: %v", data, err)
	}
	return value
}

// checkForm checks that data is read as want and that want is written as data.
func checkForm[T Content](t *testing.T, data []byte, want T) {
	t.Helper()
	got, err := Unmarshal[T](data)
	if err != nil {
		t.Fatalf("Unmarshal() returned error: %v", err)
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("Unmarshal() = %#v, want %#v", got, want)
	}

	written, err := Marshal(want)
	if err != nil {
		t.Fatalf("Marshal() returned error: %v", err)
	}
	if !reflect.DeepEqual(jsonValue(t, written), jsonValue(t, data)) {
		t.Errorf("Marshal() = %s, want %s", written, data)
	}
}

func TestTopicForm(t *testing.T) {
	checkForm(t, readTestdata(t, "topic.json"), course.Topic{Title: "Design", Summary: "From needs to tables", Position: 1})
}

func TestUnmarshalRefuses(t *testing.T) {
	inExercise := func(exercise string) string {
		return `{"activities": [{"exercise": ` + exercise + `}]}`
	}
	tests := []struct {
		name      string
		unmarshal func([]byte) error
		data      string
	}{
		{"unknown field of a topic", unmarshalError[course.Topic], `{"title": "Design", "published": true}`},
		{"two topics", unmarshalError[course.Topic], `{"title": "Design"} {"title": "Design"}`},
		{"text after a topic", unmarshalError[course.Topic], `{"title": "Design"} }`},
		{"nothing", unmarshalError[course.Topic], ``},
		{"null", unmarshalError[course.Lesson], ` null `},
		{"unknown field of a diagram column", unmarshalError[course.Diagram], `{"tables": [{"columns": [{"type": "int"}]}]}`},
		{"unknown field of a lesson", unmarshalError[course.Lesson], `{"published": true}`},
		{"unknown field of an activity", unmarshalError[course.Lesson], `{"activities": [{"solution": "a"}]}`},
		{"unknown field of a hint", unmarshalError[course.Lesson], `{"activities": [{"hints": [{"isOpen": true}]}]}`},
		{"unknown field of an exercise", unmarshalError[course.Lesson], inExercise(`{"kind": "MULTIPLE_CHOICE", "decoys": []}`)},
		{"unknown field of an option", unmarshalError[course.Lesson], inExercise(`{"kind": "MULTIPLE_CHOICE", "options": [{"correct": true}]}`)},
		{"unknown field deep in a diagram exercise", unmarshalError[course.Lesson], inExercise(`{"kind": "DIAGRAM", "solution": {"tables": [{"title": "guest"}]}}`)},
		{"unknown exercise kind", unmarshalError[course.Lesson], inExercise(`{"kind": "ESSAY"}`)},
		{"exercise without a kind", unmarshalError[course.Lesson], inExercise(`{}`)},
		{"exercise that is no object", unmarshalError[course.Lesson], inExercise(`"MATCHING"`)},
		{"unknown field of an exam", unmarshalError[course.Exam], `{"published": true}`},
		{"unknown field of a badge", unmarshalError[course.Exam], `{"badge": {"icon": "star"}}`},
		{"unknown field of a question", unmarshalError[course.Exam], `{"questions": [{"points": 10}]}`},
		{"peer review in an exam", unmarshalError[course.Exam], `{"questions": [{"exercise": {"kind": "PEER_REVIEW", "diagramActivityId": "draw", "samples": []}}]}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := tt.unmarshal([]byte(tt.data)); err == nil {
				t.Errorf("Unmarshal(%s) returned no error", tt.data)
			}
		})
	}
}

func unmarshalError[T Content](data []byte) error {
	_, err := Unmarshal[T](data)
	return err
}
