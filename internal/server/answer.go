package server

import (
	"encoding/json"
	"fmt"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
)

// submittedAnswer is what a learner sent as the answer to an exercise.
type submittedAnswer struct {
	Answer course.Answer
	// SubmissionID names the diagram that a peer review is about.
	SubmissionID string
}

// UnmarshalJSON reads the answer of the kind that data names. The error is
// course.ErrUnfitAnswer when a part is answered twice.
func (a *submittedAnswer) UnmarshalJSON(data []byte) error {
	var header struct {
		Kind string `json:"kind"`
	}
	if err := json.Unmarshal(data, &header); err != nil {
		return err
	}
	var err error
	switch header.Kind {
	case coursejson.MultipleChoiceKind:
		a.Answer, err = parseAnswer[multipleChoiceAnswerJSON](data)
	case coursejson.MatchingKind:
		a.Answer, err = parseAnswer[matchingAnswerJSON](data)
	case coursejson.CompletionKind:
		a.Answer, err = parseAnswer[completionAnswerJSON](data)
	case coursejson.GroupingKind:
		a.Answer, err = parseAnswer[groupingAnswerJSON](data)
	case coursejson.FunctionalDependenciesKind:
		a.Answer, err = parseAnswer[functionalDependenciesAnswerJSON](data)
	case coursejson.DiagramDesignKind:
		a.Answer, err = parseAnswer[diagramAnswerJSON](data)
	case coursejson.PeerReviewKind:
		var form peerReviewAnswerJSON
		err = decodeStrict(data, &form)
		a.Answer, a.SubmissionID = course.NamedFlaws(form.Flaws), form.SubmissionID
	default:
		return fmt.Errorf("unknown kind of answer %q", header.Kind)
	}
	return err
}

// answerForm is the JSON form of the answer to one kind of exercise.
type answerForm interface {
	answer() (course.Answer, error)
}

func parseAnswer[F answerForm](data []byte) (course.Answer, error) {
	var form F
	if err := decodeStrict(data, &form); err != nil {
		return nil, err
	}
	return form.answer()
}

type multipleChoiceAnswerJSON struct {
	Kind      string   `json:"kind"`
	OptionIDs []string `json:"optionIds"`
}

func (a multipleChoiceAnswerJSON) answer() (course.Answer, error) {
	return course.ChosenOptions(a.OptionIDs), nil
}

type matchingAnswerJSON struct {
	Kind  string `json:"kind"`
	Pairs []struct {
		Left  string `json:"left"`
		Right string `json:"right"`
	} `json:"pairs"`
}

func (a matchingAnswerJSON) answer() (course.Answer, error) {
	pairs := make(course.ChosenPairs, len(a.Pairs))
	for i, pair := range a.Pairs {
		pairs[i] = course.Pair(pair)
	}
	return pairs, nil
}

type completionAnswerJSON struct {
	Kind   string `json:"kind"`
	Blanks []struct {
		ID   string `json:"id"`
		Text string `json:"text"`
	} `json:"blanks"`
}

func (a completionAnswerJSON) answer() (course.Answer, error) {
	filled := course.FilledBlanks{}
	for _, blank := range a.Blanks {
		if _, isRepeated := filled[blank.ID]; isRepeated {
			return nil, course.ErrUnfitAnswer
		}
		filled[blank.ID] = blank.Text
	}
	return filled, nil
}

type groupingAnswerJSON struct {
	Kind  string `json:"kind"`
	Items []struct {
		Item  string `json:"item"`
		Group string `json:"group"`
	} `json:"items"`
}

func (a groupingAnswerJSON) answer() (course.Answer, error) {
	placed := course.PlacedItems{}
	for _, item := range a.Items {
		if _, isRepeated := placed[item.Item]; isRepeated {
			return nil, course.ErrUnfitAnswer
		}
		placed[item.Item] = item.Group
	}
	return placed, nil
}

type functionalDependenciesAnswerJSON struct {
	Kind         string           `json:"kind"`
	Dependencies []dependencyJSON `json:"dependencies"`
}

func (a functionalDependenciesAnswerJSON) answer() (course.Answer, error) {
	return course.AnsweredDependencies(convertAll(a.Dependencies, func(d dependencyJSON) course.AnsweredDependency {
		return course.AnsweredDependency(d)
	})), nil
}

type diagramAnswerJSON struct {
	Kind    string      `json:"kind"`
	Diagram diagramJSON `json:"diagram"`
}

func (a diagramAnswerJSON) answer() (course.Answer, error) {
	return course.Diagram(a.Diagram), nil
}

type peerReviewAnswerJSON struct {
	Kind         string        `json:"kind"`
	SubmissionID string        `json:"submissionId"`
	Flaws        []course.Flaw `json:"flaws"`
}
