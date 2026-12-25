package coursejson

import (
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

// fill sets every field of value and of its parts, and gives every list one
// element. It leaves interfaces as they are.
func fill(value reflect.Value) {
	switch value.Kind() {
	case reflect.String:
		value.SetString("set")
	case reflect.Int:
		value.SetInt(1)
	case reflect.Bool:
		value.SetBool(true)
	case reflect.Slice:
		value.Set(reflect.MakeSlice(value.Type(), 1, 1))
		fill(value.Index(0))
	case reflect.Struct:
		for i := range value.NumField() {
			fill(value.Field(i))
		}
	}
}

func filled[T any]() T {
	var value T
	fill(reflect.ValueOf(&value).Elem())
	return value
}

// checkKept checks that no field of content is lost on the way through its form.
func checkKept[T Content](t *testing.T, content T) {
	t.Helper()
	data, err := Marshal(content)
	if err != nil {
		t.Fatalf("Marshal() returned error: %v", err)
	}
	got, err := Unmarshal[T](data)
	if err != nil || !reflect.DeepEqual(got, content) {
		t.Errorf("Unmarshal(Marshal()) = %#v, %v, want %#v", got, err, content)
	}
}

// A field that is added to a type of course has to be added to its form.
func TestFormKeepsEveryField(t *testing.T) {
	exercises := []course.Exercise{
		filled[course.MultipleChoice](), filled[course.Matching](), filled[course.Completion](), filled[course.Grouping](),
		filled[course.FunctionalDependencies](), filled[course.DiagramDesign](), filled[course.PeerReview](),
	}
	lesson := filled[course.Lesson]()
	activity := lesson.Activities[0]
	lesson.Activities = nil
	for _, exercise := range exercises {
		activity.Exercise = exercise
		lesson.Activities = append(lesson.Activities, activity)
	}
	exam := filled[course.Exam]()
	exam.Questions[0].Exercise = filled[course.MultipleChoice]()

	checkKept(t, filled[course.Topic]())
	checkKept(t, lesson)
	checkKept(t, exam)
	checkKept(t, filled[course.Diagram]())
}
