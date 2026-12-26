package coursejson

import (
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func TestDraftLessonForm(t *testing.T) {
	data := []byte(`{
		"topicId": "design", "title": "Designing a hotel", "text": "A hotel.", "videoUrl": "https://example.com/hotel", "position": 2,
		"activities": [{
			"id": "draw", "title": "Draw", "story": "By the sea.", "prompt": "Draw it.", "points": 10, "exercise": null,
			"hints": [{"id": "draw-1", "text": "Start with the guest.", "cost": 20}]
		}]
	}`)
	checkForm(t, data, course.Lesson{
		TopicID:  "design",
		Title:    "Designing a hotel",
		Text:     "A hotel.",
		VideoURL: "https://example.com/hotel",
		Position: 2,
		Activities: []course.Activity{{
			ID:     "draw",
			Title:  "Draw",
			Story:  "By the sea.",
			Prompt: "Draw it.",
			Points: 10,
			Hints:  []course.Hint{{ID: "draw-1", Text: "Start with the guest.", Cost: 20}},
		}},
	})
}

func TestMarshalWritesEveryFieldOfALesson(t *testing.T) {
	tests := []struct {
		name   string
		lesson course.Lesson
		want   string
	}{
		{"empty", course.Lesson{}, `{"topicId":"","title":"","text":"","videoUrl":"","position":0,"activities":[]}`},
		{
			"empty activity",
			course.Lesson{Activities: []course.Activity{{}}},
			`{"topicId":"","title":"","text":"","videoUrl":"","position":0,"activities":[{"id":"","title":"","story":"","prompt":"","points":0,"exercise":null,"hints":[]}]}`,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Marshal(tt.lesson)
			if err != nil || string(got) != tt.want {
				t.Errorf("Marshal() = %s, %v, want %s", got, err, tt.want)
			}
		})
	}
}

func TestUnmarshalActivityWithoutExerciseField(t *testing.T) {
	got, err := Unmarshal[course.Lesson]([]byte(`{"activities": [{"id": "draw"}]}`))
	want := []course.Activity{{ID: "draw", Hints: []course.Hint{}}}
	if err != nil || !reflect.DeepEqual(got.Activities, want) {
		t.Errorf("Unmarshal() activities = %#v, %v, want %#v", got.Activities, err, want)
	}
}
