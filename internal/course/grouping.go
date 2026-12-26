package course

import (
	"maps"
	"slices"
)

// Grouping asks the learner to sort every item into a named group.
type Grouping struct {
	Groups []Group
}

// Group is a named set of items. It can be empty, as a decoy.
type Group struct {
	Name  string
	Items []string
}

// PlacedItems holds the group a learner chose for each item.
type PlacedItems map[string]string

// GroupingView is what a learner sees of a Grouping.
type GroupingView struct {
	Groups []string
	Items  []string
}

func (PlacedItems) isAnswer() {}
func (GroupingView) isView()  {}

// Problems lists what keeps the exercise from being published.
func (g Grouping) Problems() []Problem {
	var list problemList
	if len(g.Groups) < minChoices {
		list.add(TooFew, "groups")
	}
	if len(g.solution()) == 0 {
		list.add(NoSolution, "groups")
	}

	names, items := textSet{}, textSet{}
	for i, group := range g.Groups {
		list.requireUnique(names, group.Name, "groups[%d].name", i)
		for j, item := range group.Items {
			list.requireUnique(items, item, "groups[%d].items[%d]", i, j)
		}
	}
	return list.problems
}

// Grade reports whether answer places every item in its group.
func (g Grouping) Grade(answer Answer) (bool, error) {
	placed, ok := answer.(PlacedItems)
	if !ok {
		return false, ErrUnfitAnswer
	}
	return gradeChoices(placed, g.solution(), g.names())
}

// View returns the names of the groups and the items, each sorted by text.
func (g Grouping) View() View {
	return GroupingView{
		Groups: g.names().sorted(),
		Items:  slices.Sorted(maps.Keys(g.solution())),
	}
}

func (g Grouping) solution() map[string]string {
	solution := map[string]string{}
	for _, group := range g.Groups {
		for _, item := range group.Items {
			solution[item] = group.Name
		}
	}
	return solution
}

func (g Grouping) names() textSet {
	names := textSet{}
	for _, group := range g.Groups {
		names.add(group.Name)
	}
	return names
}
