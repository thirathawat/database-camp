package server

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

// sampleExercises are the exercises of the activities in the lesson samples.
func sampleExercises() []course.Exercise {
	guest := course.Table{Name: "guest", Columns: []course.Column{{Name: "guest_id", IsPrimaryKey: true}, {Name: "first_name"}}}
	stay := course.Table{Name: "stay", Columns: []course.Column{{Name: "stay_id", IsPrimaryKey: true}, {Name: "guest_id", IsForeignKey: true}}}
	return []course.Exercise{
		course.MultipleChoice{Options: []course.Option{{ID: "a", Text: "Guest", Correct: true}, {ID: "b", Text: "Room number"}}},
		course.Matching{Pairs: []course.Pair{{Left: "Relation", Right: "Table"}, {Left: "Attribute", Right: "Column"}}, Decoys: []string{"Row"}},
		course.Completion{Blanks: []course.Blank{{ID: "key", Before: "A", After: "key identifies a row.", Text: "primary"}}, Decoys: []string{"foreign"}},
		course.Grouping{Groups: []course.Group{{Name: "Entity", Items: []string{"Guest"}}, {Name: "Relationship", Items: []string{"Books"}}}},
		course.FunctionalDependencies{
			Dependencies: []course.Dependency{{Determinants: []course.Term{{Text: "guest_id", Given: true}, {Text: "stay_date"}}, Dependent: course.Term{Text: "room_id"}}},
			Decoys:       []string{"first_name"},
			ShowsGaps:    true,
		},
		course.DiagramDesign{
			Solution:     course.Diagram{Tables: []course.Table{guest, stay}, Relationships: []course.Relationship{{From: "guest", To: "stay", Cardinality: course.OneToMany}}},
			Given:        course.Diagram{Tables: []course.Table{{Name: "guest", Columns: []course.Column{{Name: "guest_id"}}}}},
			DecoyTables:  []string{"invoice"},
			DecoyColumns: []string{"phone"},
			ShowsGaps:    true,
		},
		course.PeerReview{DiagramActivityID: "draw", Samples: []course.SampleDiagram{{ID: "without-keys"}}},
	}
}

func TestExerciseJSONMatchesTheSamples(t *testing.T) {
	var lesson struct {
		Activities []struct {
			ID       string
			Exercise json.RawMessage
		}
	}
	if err := json.Unmarshal(readSample(t, "responses/lesson"), &lesson); err != nil {
		t.Fatal(err)
	}
	for i, exercise := range sampleExercises() {
		t.Run(lesson.Activities[i].ID, func(t *testing.T) {
			got, err := json.Marshal(newExerciseJSON(exercise.View()))
			if err != nil {
				t.Fatalf("Marshal() returned error: %v", err)
			}
			checkJSON(t, got, lesson.Activities[i].Exercise)
		})
	}
}

func TestExerciseJSONHasNoNullLists(t *testing.T) {
	for _, exercise := range []course.Exercise{
		course.MultipleChoice{}, course.Matching{}, course.Completion{}, course.Grouping{}, course.FunctionalDependencies{}, course.DiagramDesign{},
	} {
		got, err := json.Marshal(newExerciseJSON(exercise.View()))
		if err != nil {
			t.Fatalf("Marshal() of %T returned error: %v", exercise, err)
		}
		if strings.Contains(string(got), "null") {
			t.Errorf("Marshal() of %T = %s, want empty lists", exercise, got)
		}
	}
}
