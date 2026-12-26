package course

import (
	"fmt"
	"maps"
	"slices"
)

// FunctionalDependencies asks the learner to complete which columns determine
// which column.
type FunctionalDependencies struct {
	Dependencies []Dependency
	// Decoys are texts in the word bank that belong nowhere.
	Decoys []string
	// ShowsGaps tells the learner how many dependencies and determinants to
	// find. Without it they see only the given parts and add the others.
	ShowsGaps bool
}

// Dependency states that the determinants together determine the dependent.
type Dependency struct {
	Determinants []Term
	Dependent    Term
}

// Term is a column in a dependency. A given term is shown from the start.
type Term struct {
	Text  string
	Given bool
}

// AnsweredDependencies holds the dependencies a learner made.
type AnsweredDependencies []AnsweredDependency

// AnsweredDependency is one dependency a learner made. An empty text stands for
// a part that is not filled in.
type AnsweredDependency struct {
	Determinants []string
	Dependent    string
}

// FunctionalDependenciesView is what a learner sees of a FunctionalDependencies.
type FunctionalDependenciesView struct {
	Dependencies []DependencyView
	WordBank     []string
	ShowsGaps    bool
}

// DependencyView is a dependency in which an empty text is a gap.
type DependencyView struct {
	Determinants []string
	Dependent    string
}

func (AnsweredDependencies) isAnswer()     {}
func (FunctionalDependenciesView) isView() {}

// Problems lists what keeps the exercise from being published.
func (f FunctionalDependencies) Problems() []Problem {
	var list problemList
	switch {
	case len(f.Dependencies) == 0:
		list.add(TooFew, "dependencies")
	case !slices.ContainsFunc(f.Dependencies, Dependency.hasGap):
		list.add(NothingToDo, "dependencies")
	case len(f.wordBank()) < minChoices:
		list.add(TooFew, "decoys")
	}

	dependencies, texts := textSet{}, textSet{}
	for i, dependency := range f.Dependencies {
		if len(dependency.Determinants) == 0 {
			list.add(TooFew, "dependencies[%d].determinants", i)
		}
		columns := textSet{}
		for j, determinant := range dependency.Determinants {
			list.requireUnique(columns, determinant.Text, "dependencies[%d].determinants[%d].text", i, j)
			texts.add(determinant.Text)
		}
		list.requireUnique(columns, dependency.Dependent.Text, "dependencies[%d].dependent.text", i)
		texts.add(dependency.Dependent.Text)
		if answer := dependency.answer(); answer.isFilled() {
			list.requireUnique(dependencies, answer.key(), "dependencies[%d]", i)
		}
	}
	for i, decoy := range f.Decoys {
		list.requireUnique(texts, decoy, "decoys[%d]", i)
	}
	return list.problems
}

// Grade reports whether answer holds every dependency and nothing else.
func (f FunctionalDependencies) Grade(answer Answer) (bool, error) {
	answered, ok := answer.(AnsweredDependencies)
	if !ok {
		return false, ErrUnfitAnswer
	}

	columns := f.columns()
	got := textSet{}
	isComplete := true
	for _, dependency := range answered {
		if !dependency.fits(columns) {
			return false, ErrUnfitAnswer
		}
		if !dependency.isFilled() {
			isComplete = false
			continue
		}
		key := dependency.key()
		if got.has(key) {
			return false, ErrUnfitAnswer
		}
		got.add(key)
	}

	want := textSet{}
	for _, dependency := range f.Dependencies {
		want.add(dependency.answer().key())
	}
	return isComplete && maps.Equal(got, want), nil
}

// View returns the given parts, with the gaps when the exercise shows them, and
// the word bank sorted by text.
func (f FunctionalDependencies) View() View {
	var dependencies []DependencyView
	for _, dependency := range f.Dependencies {
		if f.ShowsGaps || dependency.hasGiven() {
			dependencies = append(dependencies, dependency.view(f.ShowsGaps))
		}
	}
	return FunctionalDependenciesView{
		Dependencies: dependencies,
		WordBank:     f.wordBank().sorted(),
		ShowsGaps:    f.ShowsGaps,
	}
}

// wordBank returns the texts of the gaps and the decoys.
func (f FunctionalDependencies) wordBank() textSet {
	bank := newTextSet(f.Decoys...)
	for _, dependency := range f.Dependencies {
		for _, term := range dependency.terms() {
			if !term.Given {
				bank.add(term.Text)
			}
		}
	}
	return bank
}

// columns returns every text an answer can hold.
func (f FunctionalDependencies) columns() textSet {
	columns := newTextSet(f.Decoys...)
	for _, dependency := range f.Dependencies {
		for _, term := range dependency.terms() {
			columns.add(term.Text)
		}
	}
	return columns
}

func (d Dependency) terms() []Term {
	return append(slices.Clone(d.Determinants), d.Dependent)
}

func (d Dependency) hasGap() bool {
	return slices.ContainsFunc(d.terms(), func(term Term) bool { return !term.Given })
}

func (d Dependency) hasGiven() bool {
	return slices.ContainsFunc(d.terms(), func(term Term) bool { return term.Given })
}

// answer returns the right answer to the dependency.
func (d Dependency) answer() AnsweredDependency {
	determinants := make([]string, len(d.Determinants))
	for i, determinant := range d.Determinants {
		determinants[i] = determinant.Text
	}
	return AnsweredDependency{
		Determinants: determinants,
		Dependent:    d.Dependent.Text,
	}
}

// view lists the given determinants before the gaps, so that the place of a gap
// says nothing about the solution.
func (d Dependency) view(showsGaps bool) DependencyView {
	var view DependencyView
	gaps := 0
	for _, determinant := range d.Determinants {
		if determinant.Given {
			view.Determinants = append(view.Determinants, determinant.Text)
		} else {
			gaps++
		}
	}
	if showsGaps {
		view.Determinants = append(view.Determinants, make([]string, gaps)...)
	}
	if d.Dependent.Given {
		view.Dependent = d.Dependent.Text
	}
	return view
}

// key identifies a dependency whatever the order of its determinants.
func (d AnsweredDependency) key() string {
	return fmt.Sprintf("%q %q", slices.Sorted(slices.Values(d.Determinants)), d.Dependent)
}

func (d AnsweredDependency) isFilled() bool {
	return d.Dependent != "" && len(d.Determinants) > 0 && !slices.Contains(d.Determinants, "")
}

// fits reports whether every filled part is one of columns and no determinant
// is repeated.
func (d AnsweredDependency) fits(columns textSet) bool {
	seen := textSet{}
	for _, determinant := range d.Determinants {
		if !seen.addOffered(determinant, columns) {
			return false
		}
	}
	return columns.allows(d.Dependent)
}
