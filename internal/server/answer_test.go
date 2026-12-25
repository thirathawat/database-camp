package server

import (
	"encoding/json"
	"errors"
	"reflect"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

// everyFlaw is the answer of the sample, so that the client's names are checked.
func everyFlaw() course.NamedFlaws {
	return course.NamedFlaws{
		course.MissingTable, course.ExtraTable, course.MissingColumn, course.ExtraColumn,
		course.WrongKey, course.MissingRelationship, course.ExtraRelationship, course.WrongCardinality,
	}
}

func TestAnswerJSON(t *testing.T) {
	for name, want := range map[string]submittedAnswer{
		"multiple-choice": {Answer: course.ChosenOptions{"a"}},
		"matching":        {Answer: course.ChosenPairs{{Left: "Relation", Right: "Table"}, {Left: "Attribute"}}},
		"completion":      {Answer: course.FilledBlanks{"key": "primary"}},
		"grouping":        {Answer: course.PlacedItems{"Guest": "Entity", "Books": "Relationship"}},
		"functional-dependencies": {Answer: course.AnsweredDependencies{
			{Determinants: []string{"guest_id", "stay_date"}, Dependent: "room_id"},
		}},
		"diagram":     {Answer: sampleExercises()[5].(course.DiagramDesign).Solution},
		"peer-review": {Answer: everyFlaw(), SubmissionID: "submission-1"},
	} {
		t.Run(name, func(t *testing.T) {
			var body struct{ Answer submittedAnswer }
			if err := json.Unmarshal(readSample(t, "requests/answer-"+name), &body); err != nil {
				t.Fatalf("Unmarshal() returned error: %v", err)
			}
			if !reflect.DeepEqual(body.Answer, want) {
				t.Errorf("answer = %#v, want %#v", body.Answer, want)
			}
		})
	}
}

func TestAnswerJSONRefuses(t *testing.T) {
	for name, tt := range map[string]struct {
		body  string
		unfit bool
	}{
		"unknown kind":         {`{"kind":"ESSAY"}`, false},
		"no kind":              {`{}`, false},
		"no object":            {`"a"`, false},
		"unknown field":        {`{"kind":"MULTIPLE_CHOICE","optionIds":[],"points":9}`, false},
		"wrong type":           {`{"kind":"MULTIPLE_CHOICE","optionIds":"a"}`, false},
		"blank filled twice":   {`{"kind":"COMPLETION","blanks":[{"id":"key","text":"a"},{"id":"key","text":"b"}]}`, true},
		"item placed twice":    {`{"kind":"GROUPING","items":[{"item":"A","group":"a"},{"item":"A","group":"b"}]}`, true},
		"diagram has a field":  {`{"kind":"DIAGRAM","diagram":{"tables":[],"relationships":[],"id":"x"}}`, false},
		"diagram that is null": {`{"kind":"DIAGRAM","diagram":null}`, false},
	} {
		t.Run(name, func(t *testing.T) {
			var answer submittedAnswer
			err := json.Unmarshal([]byte(tt.body), &answer)
			if err == nil || errors.Is(err, course.ErrUnfitAnswer) != tt.unfit {
				t.Errorf("Unmarshal() returned %v, want an error, unfit: %t", err, tt.unfit)
			}
		})
	}
}
