// Package course holds the content of Database Camp: what is complete, how an
// answer is graded and what a learner may see. It knows nothing about JSON,
// HTTP or MongoDB.
package course

import (
	"errors"
	"maps"
)

// ErrUnfitAnswer tells that an answer does not fit its exercise, because it is
// of another kind, uses a part the exercise does not offer or repeats one.
var ErrUnfitAnswer = errors.New("answer does not fit the exercise")

// Exercise is what a learner is asked to do, together with its solution.
type Exercise interface {
	// Problems lists what keeps the exercise from being published.
	Problems() []Problem
	// View returns what a learner may see of an exercise without Problems,
	// without the solution.
	View() View
}

// GradedExercise is an exercise that holds everything needed to grade it.
type GradedExercise interface {
	Exercise
	// Grade reports whether answer is right, for an exercise without Problems.
	// An answer that is not filled in completely is wrong. The error is
	// ErrUnfitAnswer when it cannot be graded.
	Grade(answer Answer) (bool, error)
}

// Answer is what a learner answered to one kind of exercise.
type Answer interface{ isAnswer() }

// View is what a learner sees of one kind of exercise.
type View interface{ isView() }

// gradeChoices reports whether chosen, which maps each part to a text, equals
// solution. An empty text stands for a part that is not filled in. The error is
// ErrUnfitAnswer when chosen has a part that solution lacks, or another text
// that is not in offered.
func gradeChoices(chosen, solution map[string]string, offered textSet) (bool, error) {
	for part, text := range chosen {
		if _, ok := solution[part]; !ok || !offered.allows(text) {
			return false, ErrUnfitAnswer
		}
	}
	return maps.Equal(chosen, solution), nil
}
