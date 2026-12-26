package coursejson

import (
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func column(name string, keys ...string) course.Column {
	column := course.Column{Name: name}
	for _, key := range keys {
		column.IsPrimaryKey = column.IsPrimaryKey || key == "primary"
		column.IsForeignKey = column.IsForeignKey || key == "foreign"
	}
	return column
}

// exampleLesson is the lesson of testdata/lesson.json.
func exampleLesson() course.Lesson {
	stay := course.Table{Name: "stay", Columns: []course.Column{column("stay_id", "primary"), column("guest_id", "foreign")}}
	exercises := []struct {
		id, title, story string
		exercise         course.Exercise
	}{
		{"choice", "Choice", "A small hotel by the sea.", course.MultipleChoice{Options: []course.Option{{ID: "a", Text: "Guest", Correct: true}, {ID: "b", Text: "Room number"}}}},
		{"match", "Match", "", course.Matching{Pairs: []course.Pair{{Left: "Relation", Right: "Table"}, {Left: "Attribute", Right: "Column"}}, Decoys: []string{"Row"}}},
		{"blanks", "Blanks", "", course.Completion{Blanks: []course.Blank{{ID: "key", Before: "A", After: "key identifies a row.", Text: "primary"}}, Decoys: []string{"foreign"}}},
		{"sort", "Sort", "", course.Grouping{Groups: []course.Group{{Name: "Entity", Items: []string{"Guest"}}, {Name: "Relationship", Items: []string{"Books"}}}}},
		{"depend", "Depend", "", course.FunctionalDependencies{
			Dependencies: []course.Dependency{{Determinants: []course.Term{{Text: "guest_id", Given: true}, {Text: "stay_date"}}, Dependent: course.Term{Text: "room_id"}}},
			Decoys:       []string{"first_name"},
			ShowsGaps:    true,
		}},
		{"draw", "Draw", "", course.DiagramDesign{
			Solution: course.Diagram{
				Tables:        []course.Table{{Name: "guest", Columns: []course.Column{column("guest_id", "primary"), column("first_name")}}, stay},
				Relationships: []course.Relationship{{From: "guest", To: "stay", Cardinality: course.OneToMany}},
			},
			Given:        course.Diagram{Tables: []course.Table{{Name: "guest", Columns: []course.Column{column("guest_id")}}}, Relationships: []course.Relationship{}},
			DecoyTables:  []string{"invoice"},
			DecoyColumns: []string{"phone"},
			ShowsGaps:    true,
		}},
		{"review", "Review", "", course.PeerReview{
			DiagramActivityID: "draw",
			Samples: []course.SampleDiagram{{
				ID: "without-keys",
				Diagram: course.Diagram{
					Tables:        []course.Table{{Name: "guest", Columns: []course.Column{column("guest_id"), column("first_name")}}, stay},
					Relationships: []course.Relationship{},
				},
			}},
		}},
	}

	lesson := course.Lesson{TopicID: "design", Title: "Designing a hotel", Text: "A **hotel** has guests.", VideoURL: "https://example.com/hotel", Position: 1}
	for _, e := range exercises {
		lesson.Activities = append(lesson.Activities, course.Activity{
			ID:       e.id,
			Title:    e.title,
			Story:    e.story,
			Prompt:   "What fits?",
			Points:   10,
			Exercise: e.exercise,
			Hints:    []course.Hint{},
		})
	}
	lesson.Activities[0].Hints = []course.Hint{{ID: "choice-1", Text: "Look for a noun."}, {ID: "choice-2", Text: "A guest has a name.", Cost: 20}}
	return lesson
}

func TestLessonForm(t *testing.T) {
	checkForm(t, readTestdata(t, "lesson.json"), exampleLesson())
}

func TestMarshalWritesEveryFieldOfAnExercise(t *testing.T) {
	const emptyDiagram = `{"tables":[],"relationships":[]}`
	tests := []struct {
		name     string
		exercise course.Exercise
		want     string
	}{
		{"multiple choice", course.MultipleChoice{}, `{"kind":"MULTIPLE_CHOICE","options":[]}`},
		{"matching", course.Matching{}, `{"kind":"MATCHING","pairs":[],"decoys":[]}`},
		{"completion", course.Completion{}, `{"kind":"COMPLETION","blanks":[],"decoys":[]}`},
		{"grouping", course.Grouping{}, `{"kind":"GROUPING","groups":[]}`},
		{"group", course.Grouping{Groups: []course.Group{{}}}, `{"kind":"GROUPING","groups":[{"name":"","items":[]}]}`},
		{"functional dependencies", course.FunctionalDependencies{}, `{"kind":"FUNCTIONAL_DEPENDENCIES","dependencies":[],"decoys":[],"showsGaps":false}`},
		{
			"dependency", course.FunctionalDependencies{Dependencies: []course.Dependency{{}}},
			`{"kind":"FUNCTIONAL_DEPENDENCIES","dependencies":[{"determinants":[],"dependent":{"text":"","isGiven":false}}],"decoys":[],"showsGaps":false}`,
		},
		{
			"diagram", course.DiagramDesign{},
			`{"kind":"DIAGRAM","solution":` + emptyDiagram + `,"given":` + emptyDiagram + `,"decoyTables":[],"decoyColumns":[],"showsGaps":false}`,
		},
		{"peer review", course.PeerReview{}, `{"kind":"PEER_REVIEW","diagramActivityId":"","samples":[]}`},
		{
			"sample", course.PeerReview{Samples: []course.SampleDiagram{{}}},
			`{"kind":"PEER_REVIEW","diagramActivityId":"","samples":[{"id":"","diagram":` + emptyDiagram + `}]}`,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Marshal(course.Lesson{Activities: []course.Activity{{Exercise: tt.exercise}}})
			want := `{"topicId":"","title":"","text":"","videoUrl":"","position":0,"activities":[{"id":"","title":"","story":"","prompt":"","points":0,"exercise":` +
				tt.want + `,"hints":[]}]}`
			if err != nil || string(got) != want {
				t.Errorf("Marshal() = %s, %v, want %s", got, err, want)
			}
		})
	}
}

func TestMarshalRefusesExerciseWithoutForm(t *testing.T) {
	lesson := course.Lesson{Activities: []course.Activity{{Exercise: &course.Matching{}}}}
	if got, err := Marshal(lesson); err == nil {
		t.Errorf("Marshal() = %s, want an error", got)
	}
}
