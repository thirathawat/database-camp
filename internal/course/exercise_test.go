package course

import (
	"errors"
	"reflect"
	"testing"
)

// kindTests holds the cases of one kind of exercise. Grades and unfit answers
// are given to exercise.
type kindTests struct {
	exercise GradedExercise
	grades   []gradeTest
	unfit    []unfitTest
	problems []problemsTest
	views    []viewTest
}

type gradeTest struct {
	name   string
	answer Answer
	want   bool
}

type unfitTest struct {
	name   string
	answer Answer
}

type problemsTest struct {
	name     string
	exercise Exercise
	want     []Problem
}

type viewTest struct {
	name     string
	exercise Exercise
	want     View
}

var testsByKind = map[string]kindTests{
	"multiple choice":         multipleChoiceTests,
	"matching":                matchingTests,
	"completion":              completionTests,
	"grouping":                groupingTests,
	"functional dependencies": functionalDependenciesTests,
	"diagram design":          diagramDesignTests,
}

type otherAnswer struct{}

func (otherAnswer) isAnswer() {}

func TestGrade(t *testing.T) {
	for kind, tests := range testsByKind {
		for _, tt := range tests.grades {
			t.Run(kind+"/"+tt.name, func(t *testing.T) {
				got, err := tests.exercise.Grade(tt.answer)
				if err != nil {
					t.Fatalf("Grade(%v) returned error: %v", tt.answer, err)
				}
				if got != tt.want {
					t.Errorf("Grade(%v) = %t, want %t", tt.answer, got, tt.want)
				}
			})
		}
	}
}

func TestGradeUnfitAnswer(t *testing.T) {
	everyKind := []unfitTest{{"no answer", nil}, {"answer of another kind", otherAnswer{}}}
	for kind, tests := range testsByKind {
		for _, tt := range append(everyKind, tests.unfit...) {
			t.Run(kind+"/"+tt.name, func(t *testing.T) {
				got, err := tests.exercise.Grade(tt.answer)
				if got || !errors.Is(err, ErrUnfitAnswer) {
					t.Errorf("Grade(%v) = %t, %v, want false, %v", tt.answer, got, err, ErrUnfitAnswer)
				}
			})
		}
	}
}

func TestProblems(t *testing.T) {
	for kind, tests := range testsByKind {
		for _, tt := range tests.problems {
			t.Run(kind+"/"+tt.name, func(t *testing.T) {
				if got := tt.exercise.Problems(); !reflect.DeepEqual(got, tt.want) {
					t.Errorf("Problems() = %v, want %v", got, tt.want)
				}
			})
		}
	}
}

func TestView(t *testing.T) {
	for kind, tests := range testsByKind {
		for _, tt := range tests.views {
			t.Run(kind+"/"+tt.name, func(t *testing.T) {
				if got := tt.exercise.View(); !reflect.DeepEqual(got, tt.want) {
					t.Errorf("View() = %+v, want %+v", got, tt.want)
				}
			})
		}
	}
}
