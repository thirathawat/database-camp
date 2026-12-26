package course

import (
	"fmt"
	"strings"
)

// Problem is one reason why content is not complete. Path leads to the part
// that has to change, such as "options[1].text".
type Problem struct {
	Path string
	Code ProblemCode
}

// ProblemCode says what is wrong with a part of the content.
type ProblemCode string

const (
	// Missing marks a part that is empty.
	Missing ProblemCode = "MISSING"
	// Repeated marks a part that has to be unique but appeared before.
	Repeated ProblemCode = "REPEATED"
	// Padded marks a text that starts or ends with a space. A learner cannot tell
	// it from the same text without the space.
	Padded ProblemCode = "PADDED"
	// Unknown marks a part that refers to something that does not exist.
	Unknown ProblemCode = "UNKNOWN"
	// WrongMark marks a given column with a key that the solution does not have.
	WrongMark ProblemCode = "WRONG_MARK"
	// Unused marks a part that this kind of exam does not have.
	Unused ProblemCode = "UNUSED"
	// Locked marks a part that can no longer change.
	Locked ProblemCode = "LOCKED"
	// BadLink marks an address that is not a full https address.
	BadLink ProblemCode = "BAD_LINK"
	// TooSmall marks a number below the smallest one allowed.
	TooSmall ProblemCode = "TOO_SMALL"
	// TooFew marks a list too short to leave the learner a choice.
	TooFew ProblemCode = "TOO_FEW"
	// NoSolution marks an exercise without a right answer.
	NoSolution ProblemCode = "NO_SOLUTION"
	// NothingToDo marks an exercise that gives its whole solution.
	NothingToDo ProblemCode = "NOTHING_TO_DO"
)

// minChoices is the smallest list that leaves the learner a choice.
const minChoices = 2

// IncompleteError tells that content was refused because of its problems.
type IncompleteError struct {
	Problems []Problem
}

func (e *IncompleteError) Error() string {
	reasons := make([]string, len(e.Problems))
	for i, problem := range e.Problems {
		reasons[i] = problem.Path + " " + string(problem.Code)
	}
	return "content is not complete: " + strings.Join(reasons, ", ")
}

type problemList struct {
	problems []Problem
}

func (l *problemList) add(code ProblemCode, path string, args ...any) {
	l.problems = append(l.problems, Problem{
		Path: fmt.Sprintf(path, args...),
		Code: code,
	})
}

// addAll adds the problems of a part of the content that is at path.
func (l *problemList) addAll(problems []Problem, path string) {
	for _, problem := range problems {
		l.add(problem.Code, "%s.%s", path, problem.Path)
	}
}

// requirePresent adds a problem when text is blank.
func (l *problemList) requirePresent(text, path string, args ...any) {
	if isBlank(text) {
		l.add(Missing, path, args...)
	}
}

// requireUnused adds a problem when text is set.
func (l *problemList) requireUnused(text, path string, args ...any) {
	if text != "" {
		l.add(Unused, path, args...)
	}
}

// requireText adds a problem when text is blank or padded.
func (l *problemList) requireText(text, path string, args ...any) {
	switch {
	case isBlank(text):
		l.add(Missing, path, args...)
	case strings.TrimSpace(text) != text:
		l.add(Padded, path, args...)
	}
}

// requireUnique adds a problem when text is blank, padded or already in seen,
// and then adds it to seen.
func (l *problemList) requireUnique(seen textSet, text, path string, args ...any) {
	if !isBlank(text) && seen.has(text) {
		l.add(Repeated, path, args...)
	} else {
		l.requireText(text, path, args...)
	}
	seen.add(text)
}

// requireKnown adds a problem when text is blank or not known.
func (l *problemList) requireKnown(isKnown bool, text, path string, args ...any) {
	if isBlank(text) {
		l.add(Missing, path, args...)
	} else if !isKnown {
		l.add(Unknown, path, args...)
	}
}

func isBlank(text string) bool {
	return strings.TrimSpace(text) == ""
}
