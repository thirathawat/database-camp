package course

import (
	"errors"
	"reflect"
	"testing"
)

func TestPeerReviewGrade(t *testing.T) {
	flawed := changedHotel(func(d *Diagram) {
		d.Tables = d.Tables[:2]
		d.Tables[0].Columns[0].IsPrimaryKey = false
		d.Relationships = d.Relationships[:1]
	})
	tests := []struct {
		name     string
		reviewed Diagram
		answer   NamedFlaws
		want     bool
	}{
		{"every flaw", flawed, NamedFlaws{WrongKey, MissingTable}, true},
		{"one missing", flawed, NamedFlaws{WrongKey}, false},
		{"one too many", flawed, NamedFlaws{WrongKey, MissingTable, ExtraTable}, false},
		{"flaws denied", flawed, NamedFlaws{}, false},
		{"no flaws in a right diagram", hotel(), NamedFlaws{}, true},
		{"flaw in a right diagram", hotel(), NamedFlaws{ExtraTable}, false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := PeerReview{}.Grade(tt.answer, tt.reviewed, hotel())
			if got != tt.want || err != nil {
				t.Errorf("Grade(%v) = %t, %v, want %t, nil", tt.answer, got, err, tt.want)
			}
		})
	}
}

func TestPeerReviewGradeUnfitAnswer(t *testing.T) {
	for name, answer := range map[string]Answer{
		"no answer":              nil,
		"answer of another kind": otherAnswer{},
		"unknown flaw":           NamedFlaws{"UGLY"},
		"repeated flaw":          NamedFlaws{WrongKey, WrongKey},
	} {
		t.Run(name, func(t *testing.T) {
			got, err := PeerReview{}.Grade(answer, hotel(), hotel())
			if got || !errors.Is(err, ErrUnfitAnswer) {
				t.Errorf("Grade(%v) = %t, %v, want false, %v", answer, got, err, ErrUnfitAnswer)
			}
		})
	}
}

func TestPeerReviewProblems(t *testing.T) {
	tests := []struct {
		name   string
		review PeerReview
		want   []Problem
	}{
		{"complete", PeerReview{DiagramActivityID: "design", Samples: []SampleDiagram{{"one", hotel()}}}, nil},
		{"empty", PeerReview{}, []Problem{{"diagramActivityId", Missing}, {"samples", TooFew}}},
		{"samples", PeerReview{
			DiagramActivityID: "design",
			Samples: []SampleDiagram{
				{"one", hotel()},
				{"one", Diagram{}},
				{"", changedHotel(func(d *Diagram) { d.Tables[0].Columns = append(d.Tables[0].Columns, Column{Name: "guest_id"}) })},
				{"four", changedHotel(func(d *Diagram) { d.Tables[2].Columns = nil })},
			},
		}, []Problem{
			{"samples[1].id", Repeated}, {"samples[1].diagram.tables", TooFew},
			{"samples[2].id", Missing}, {"samples[2].diagram.tables[0].columns[2].name", Repeated},
		}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.review.Problems(); !reflect.DeepEqual(got, tt.want) {
				t.Errorf("Problems() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestPeerReviewView(t *testing.T) {
	review := PeerReview{DiagramActivityID: "design", Samples: []SampleDiagram{{"one", hotel()}}}
	if got, want := review.View(), (PeerReviewView{DiagramActivityID: "design"}); got != View(want) {
		t.Errorf("View() = %+v, want %+v", got, want)
	}
}
