package server

import (
	"encoding/json"
	"fmt"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
)

// exerciseJSON is what a learner receives of an exercise. It is made from the
// view, which has no solution.
type exerciseJSON struct {
	view course.View
}

func newExerciseJSON(view course.View) exerciseJSON {
	return exerciseJSON{view: view}
}

type optionJSON struct {
	ID   string `json:"id"`
	Text string `json:"text"`
}

type blankJSON struct {
	ID     string `json:"id"`
	Before string `json:"before"`
	After  string `json:"after"`
}

type dependencyJSON struct {
	Determinants []string `json:"determinants"`
	Dependent    string   `json:"dependent"`
}

// MarshalJSON writes the view together with its kind.
func (e exerciseJSON) MarshalJSON() ([]byte, error) {
	switch view := e.view.(type) {
	case course.MultipleChoiceView:
		return json.Marshal(struct {
			Kind           string       `json:"kind"`
			Options        []optionJSON `json:"options"`
			ChoosesSeveral bool         `json:"choosesSeveral"`
		}{coursejson.MultipleChoiceKind, convertAll(view.Options, func(o course.OptionView) optionJSON { return optionJSON(o) }), view.ChoosesSeveral})
	case course.MatchingView:
		return json.Marshal(struct {
			Kind   string   `json:"kind"`
			Lefts  []string `json:"lefts"`
			Rights []string `json:"rights"`
		}{coursejson.MatchingKind, textList(view.Lefts), textList(view.Rights)})
	case course.CompletionView:
		return json.Marshal(struct {
			Kind     string      `json:"kind"`
			Blanks   []blankJSON `json:"blanks"`
			WordBank []string    `json:"wordBank"`
		}{coursejson.CompletionKind, convertAll(view.Blanks, func(b course.BlankView) blankJSON { return blankJSON(b) }), textList(view.WordBank)})
	case course.GroupingView:
		return json.Marshal(struct {
			Kind   string   `json:"kind"`
			Groups []string `json:"groups"`
			Items  []string `json:"items"`
		}{coursejson.GroupingKind, textList(view.Groups), textList(view.Items)})
	case course.FunctionalDependenciesView:
		return json.Marshal(struct {
			Kind         string           `json:"kind"`
			Dependencies []dependencyJSON `json:"dependencies"`
			WordBank     []string         `json:"wordBank"`
			ShowsGaps    bool             `json:"showsGaps"`
		}{coursejson.FunctionalDependenciesKind, convertAll(view.Dependencies, func(d course.DependencyView) dependencyJSON {
			return dependencyJSON{
				Determinants: textList(d.Determinants),
				Dependent:    d.Dependent,
			}
		}), textList(view.WordBank), view.ShowsGaps})
	case course.DiagramDesignView:
		return json.Marshal(struct {
			Kind      string      `json:"kind"`
			Start     diagramJSON `json:"start"`
			Tables    []string    `json:"tables"`
			Columns   []string    `json:"columns"`
			ShowsGaps bool        `json:"showsGaps"`
		}{coursejson.DiagramDesignKind, diagramJSON(view.Start), textList(view.Tables), textList(view.Columns), view.ShowsGaps})
	case course.PeerReviewView:
		return json.Marshal(struct {
			Kind              string `json:"kind"`
			DiagramActivityID string `json:"diagramActivityId"`
		}{coursejson.PeerReviewKind, view.DiagramActivityID})
	default:
		return nil, fmt.Errorf("view of type %T has no JSON form", view)
	}
}

// diagramJSON is a diagram in the form that authored content has too.
type diagramJSON course.Diagram

// MarshalJSON writes the diagram.
func (d diagramJSON) MarshalJSON() ([]byte, error) {
	return coursejson.Marshal(course.Diagram(d))
}

// UnmarshalJSON reads a diagram without unknown fields.
func (d *diagramJSON) UnmarshalJSON(data []byte) error {
	diagram, err := coursejson.Unmarshal[course.Diagram](data)
	*d = diagramJSON(diagram)
	return err
}

// convertAll returns the converted items. The result is never nil, so that an
// empty list is not written as null.
func convertAll[F, T any](items []F, convert func(F) T) []T {
	converted := make([]T, len(items))
	for i, item := range items {
		converted[i] = convert(item)
	}
	return converted
}

// textList returns texts, or an empty list for nil.
func textList(texts []string) []string {
	if texts == nil {
		return []string{}
	}
	return texts
}
