package course

import (
	"fmt"
	"slices"
)

// PeerReview asks the learner to name the flaws in a diagram that another
// learner submitted to an earlier activity of the lesson.
type PeerReview struct {
	// DiagramActivityID names the activity whose submissions are reviewed.
	DiagramActivityID string
	// Samples are reviewed while no other learner has submitted a diagram.
	Samples []SampleDiagram
}

// SampleDiagram is a diagram to review that an admin wrote.
type SampleDiagram struct {
	ID      string
	Diagram Diagram
}

// NamedFlaws holds the flaws a learner named. It is empty when the learner
// found none.
type NamedFlaws []Flaw

// PeerReviewView is what a learner sees of a PeerReview. The diagram to review
// is chosen for each learner and is not part of it.
type PeerReviewView struct {
	DiagramActivityID string
}

func (NamedFlaws) isAnswer()   {}
func (PeerReviewView) isView() {}

// Problems lists what keeps the exercise from being published. Whether the
// diagram activity exists is up to the lesson.
func (p PeerReview) Problems() []Problem {
	var list problemList
	list.requireText(p.DiagramActivityID, "diagramActivityId")
	if len(p.Samples) == 0 {
		list.add(TooFew, "samples")
	}
	ids := textSet{}
	for i, sample := range p.Samples {
		list.requireUnique(ids, sample.ID, "samples[%d].id", i)
		list.addAll(sample.Diagram.problems(), fmt.Sprintf("samples[%d].diagram", i))
	}
	return list.problems
}

// Grade reports whether answer names exactly the flaws that reviewed has
// compared with solution. The error is ErrUnfitAnswer when answer is of another
// kind, repeats a flaw or names one that does not exist.
func (p PeerReview) Grade(answer Answer, reviewed, solution Diagram) (bool, error) {
	named, ok := answer.(NamedFlaws)
	if !ok {
		return false, ErrUnfitAnswer
	}
	seen := map[Flaw]bool{}
	for _, flaw := range named {
		if seen[flaw] || !slices.Contains(allFlaws, flaw) {
			return false, ErrUnfitAnswer
		}
		seen[flaw] = true
	}
	return slices.Equal(slices.Sorted(slices.Values(named)), reviewed.Flaws(solution)), nil
}

// View returns which activity the reviewed diagram comes from.
func (p PeerReview) View() View {
	return PeerReviewView{DiagramActivityID: p.DiagramActivityID}
}
