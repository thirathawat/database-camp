package course

import (
	"maps"
	"slices"
)

// Matching asks the learner to pair each item on the left with one on the right.
type Matching struct {
	Pairs []Pair
	// Decoys are items on the right that belong to no pair.
	Decoys []string
}

// Pair joins an item on the left to one on the right.
type Pair struct {
	Left  string
	Right string
}

// ChosenPairs holds the pairs a learner made.
type ChosenPairs []Pair

// MatchingView is what a learner sees of a Matching.
type MatchingView struct {
	Lefts  []string
	Rights []string
}

func (ChosenPairs) isAnswer() {}
func (MatchingView) isView()  {}

// Problems lists what keeps the exercise from being published.
func (m Matching) Problems() []Problem {
	var list problemList
	if len(m.Pairs) == 0 {
		list.add(TooFew, "pairs")
	} else if len(m.rights()) < minChoices {
		list.add(TooFew, "decoys")
	}

	lefts, rights := textSet{}, textSet{}
	for i, pair := range m.Pairs {
		list.requireUnique(lefts, pair.Left, "pairs[%d].left", i)
		list.requireText(pair.Right, "pairs[%d].right", i)
		rights.add(pair.Right)
	}
	for i, decoy := range m.Decoys {
		list.requireUnique(rights, decoy, "decoys[%d]", i)
	}
	return list.problems
}

// Grade reports whether answer holds every pair and nothing else.
func (m Matching) Grade(answer Answer) (bool, error) {
	chosen, ok := answer.(ChosenPairs)
	if !ok {
		return false, ErrUnfitAnswer
	}

	rights := make(map[string]string, len(chosen))
	for _, pair := range chosen {
		if _, isRepeated := rights[pair.Left]; isRepeated {
			return false, ErrUnfitAnswer
		}
		rights[pair.Left] = pair.Right
	}
	return gradeChoices(rights, m.solution(), m.rights())
}

// View returns both sides, each sorted by text.
func (m Matching) View() View {
	return MatchingView{
		Lefts:  slices.Sorted(maps.Keys(m.solution())),
		Rights: m.rights().sorted(),
	}
}

func (m Matching) solution() map[string]string {
	solution := make(map[string]string, len(m.Pairs))
	for _, pair := range m.Pairs {
		solution[pair.Left] = pair.Right
	}
	return solution
}

func (m Matching) rights() textSet {
	rights := newTextSet(m.Decoys...)
	for _, pair := range m.Pairs {
		rights.add(pair.Right)
	}
	return rights
}
