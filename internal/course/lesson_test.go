package course

import (
	"reflect"
	"testing"
)

// designLesson returns a complete lesson with a diagram and a review of it.
func designLesson() Lesson {
	return Lesson{
		TopicID: "design",
		Title:   "Designing a hotel",
		Text:    "A hotel has guests.",
		Activities: []Activity{
			{ID: "draw", Title: "Draw", Prompt: "Draw the hotel.", Points: 30, Exercise: DiagramDesign{Solution: hotel()}, Hints: []Hint{{ID: "draw-hint", Text: "Start with the guest.", Cost: 0}}},
			{ID: "review", Title: "Review", Prompt: "Find the flaws.", Points: 10, Exercise: PeerReview{DiagramActivityID: "draw", Samples: []SampleDiagram{{"one", hotel()}}}},
		},
	}
}

func changedLesson(change func(*Lesson)) Lesson {
	lesson := designLesson()
	change(&lesson)
	return lesson
}

func TestLessonProblems(t *testing.T) {
	tests := []struct {
		name   string
		lesson Lesson
		want   []Problem
	}{
		{"complete", designLesson(), nil},
		{"with a video", changedLesson(func(l *Lesson) { l.VideoURL = "https://example.com/video" }), nil},
		{"text ends with a new line", changedLesson(func(l *Lesson) { l.Text += "\n" }), nil},
		{"empty", Lesson{}, []Problem{{"topicId", Missing}, {"title", Missing}, {"text", Missing}, {"activities", TooFew}}},
		{"unknown topic", changedLesson(func(l *Lesson) { l.TopicID = "gone" }), []Problem{{"topicId", Unknown}}},
		{"video without encryption", changedLesson(func(l *Lesson) { l.VideoURL = "http://example.com/video" }), []Problem{{"videoUrl", BadLink}}},
		{"video without a host", changedLesson(func(l *Lesson) { l.VideoURL = "https:///video" }), []Problem{{"videoUrl", BadLink}}},
		{"video with only a port", changedLesson(func(l *Lesson) { l.VideoURL = "https://:443/video" }), []Problem{{"videoUrl", BadLink}}},
		{"video that is no address", changedLesson(func(l *Lesson) { l.VideoURL = "https://exa mple.com" }), []Problem{{"videoUrl", BadLink}}},
		{"empty activity", changedLesson(func(l *Lesson) { l.Activities = []Activity{{}} }), []Problem{
			{"activities[0].id", Missing}, {"activities[0].title", Missing}, {"activities[0].prompt", Missing},
			{"activities[0].points", TooSmall}, {"activities[0].exercise", Missing},
		}},
		{"incomplete exercise", changedLesson(func(l *Lesson) { l.Activities[0].Exercise = Matching{}; l.Activities = l.Activities[:1] }), []Problem{
			{"activities[0].exercise.pairs", TooFew},
		}},
		{"incomplete hints", changedLesson(func(l *Lesson) { l.Activities[1].Hints = []Hint{{Cost: -1}, {ID: "draw", Text: "Look."}} }), []Problem{
			{"activities[1].hints[0].id", Missing}, {"activities[1].hints[1].id", Repeated},
			{"activities[1].hints[0].text", Missing}, {"activities[1].hints[0].cost", TooSmall},
		}},
		{"review before its diagram", changedLesson(func(l *Lesson) { l.Activities[0], l.Activities[1] = l.Activities[1], l.Activities[0] }), []Problem{
			{"activities[0].exercise.diagramActivityId", Unknown},
		}},
		{"review of another kind", changedLesson(func(l *Lesson) {
			l.Activities[0].Exercise = Grouping{Groups: []Group{{Name: "A", Items: []string{"a"}}, {Name: "B"}}}
		}), []Problem{
			{"activities[1].exercise.diagramActivityId", Unknown},
		}},
		{"review of nothing", changedLesson(func(l *Lesson) {
			l.Activities[1].Exercise = PeerReview{Samples: []SampleDiagram{{"one", hotel()}}}
		}), []Problem{
			{"activities[1].exercise.diagramActivityId", Missing},
		}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.lesson.problems(newTextSet("design")); !reflect.DeepEqual(got, tt.want) {
				t.Errorf("problems() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestLessonDraftProblems(t *testing.T) {
	draft := Lesson{Activities: []Activity{
		{ID: "a", Hints: []Hint{{ID: "h"}, {ID: "h"}}},
		{ID: "a"},
		{Hints: []Hint{{ID: "a"}, {}}},
	}}
	want := []Problem{
		{"activities[0].hints[1].id", Repeated}, {"activities[1].id", Repeated}, {"activities[2].id", Missing},
		{"activities[2].hints[0].id", Repeated}, {"activities[2].hints[1].id", Missing},
	}
	if got := draft.draftProblems(); !reflect.DeepEqual(got, want) {
		t.Errorf("draftProblems() = %v, want %v", got, want)
	}
}

func TestLessonActivity(t *testing.T) {
	lesson := designLesson()
	if got, ok := lesson.Activity("review"); !ok || got.ID != "review" {
		t.Errorf(`Activity("review") = %v, %t, want the review`, got, ok)
	}
	if got, ok := lesson.Activity("gone"); ok {
		t.Errorf(`Activity("gone") = %v, true, want false`, got)
	}
}

func TestLessonGradeReview(t *testing.T) {
	lesson := designLesson()
	review := lesson.Activities[1].Exercise.(PeerReview)
	onlyGuest := changedHotel(func(d *Diagram) { d.Tables, d.Relationships = d.Tables[:1], nil })

	got, err := lesson.GradeReview(review, NamedFlaws{MissingTable}, onlyGuest)
	if !got || err != nil {
		t.Errorf("GradeReview() = %t, %v, want true, nil", got, err)
	}
	if got, err := lesson.GradeReview(PeerReview{DiagramActivityID: "review"}, NamedFlaws{}, hotel()); got || err == nil {
		t.Errorf("GradeReview() without a diagram activity = %t, %v, want an error", got, err)
	}
}
