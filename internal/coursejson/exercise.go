package coursejson

import (
	"encoding/json"
	"fmt"

	"github.com/thirathawat/database-camp/internal/course"
)

// The values of the kind field of an exercise. What learners receive and answer
// uses them too.
const (
	MultipleChoiceKind         = "MULTIPLE_CHOICE"
	MatchingKind               = "MATCHING"
	CompletionKind             = "COMPLETION"
	GroupingKind               = "GROUPING"
	FunctionalDependenciesKind = "FUNCTIONAL_DEPENDENCIES"
	DiagramDesignKind          = "DIAGRAM"
	PeerReviewKind             = "PEER_REVIEW"
)

// exerciseJSON is the form of the exercise of an activity or a question. It is
// null in a draft that has none yet.
type exerciseJSON struct {
	exercise course.Exercise
}

// MarshalJSON writes the fields of the exercise together with its kind.
func (e exerciseJSON) MarshalJSON() ([]byte, error) {
	switch exercise := e.exercise.(type) {
	case nil:
		return []byte("null"), nil
	case course.MultipleChoice:
		return json.Marshal(newMultipleChoiceJSON(exercise))
	case course.Matching:
		return json.Marshal(newMatchingJSON(exercise))
	case course.Completion:
		return json.Marshal(newCompletionJSON(exercise))
	case course.Grouping:
		return json.Marshal(newGroupingJSON(exercise))
	case course.FunctionalDependencies:
		return json.Marshal(newFunctionalDependenciesJSON(exercise))
	case course.DiagramDesign:
		return json.Marshal(newDiagramDesignJSON(exercise))
	case course.PeerReview:
		return json.Marshal(newPeerReviewJSON(exercise))
	default:
		return nil, fmt.Errorf("exercise of type %T has no JSON form", exercise)
	}
}

// UnmarshalJSON reads the exercise of the kind that data names.
func (e *exerciseJSON) UnmarshalJSON(data []byte) error {
	if string(data) == "null" {
		return nil
	}
	var header struct {
		Kind string `json:"kind"`
	}
	if err := json.Unmarshal(data, &header); err != nil {
		return err
	}

	var err error
	switch header.Kind {
	case MultipleChoiceKind:
		e.exercise, err = parseExercise[multipleChoiceJSON](data)
	case MatchingKind:
		e.exercise, err = parseExercise[matchingJSON](data)
	case CompletionKind:
		e.exercise, err = parseExercise[completionJSON](data)
	case GroupingKind:
		e.exercise, err = parseExercise[groupingJSON](data)
	case FunctionalDependenciesKind:
		e.exercise, err = parseExercise[functionalDependenciesJSON](data)
	case DiagramDesignKind:
		e.exercise, err = parseExercise[diagramDesignJSON](data)
	case PeerReviewKind:
		e.exercise, err = parseExercise[peerReviewJSON](data)
	default:
		return fmt.Errorf("unknown exercise kind %q", header.Kind)
	}
	return err
}

// exerciseForm is the form of one kind of exercise.
type exerciseForm interface {
	exercise() course.Exercise
}

func parseExercise[F exerciseForm](data []byte) (course.Exercise, error) {
	var form F
	if err := decodeStrict(data, &form); err != nil {
		return nil, err
	}
	return form.exercise(), nil
}
