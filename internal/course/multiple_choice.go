package course

import (
	"cmp"
	"maps"
	"slices"
)

// MultipleChoice asks the learner to choose every correct option.
type MultipleChoice struct {
	Options []Option
}

// Option is one answer a learner can choose.
type Option struct {
	ID      string
	Text    string
	Correct bool
}

// ChosenOptions holds the IDs of the options a learner chose.
type ChosenOptions []string

// MultipleChoiceView is what a learner sees of a MultipleChoice.
type MultipleChoiceView struct {
	Options []OptionView
	// ChoosesSeveral is set when more than one option is correct.
	ChoosesSeveral bool
}

// OptionView is an option without telling whether it is correct.
type OptionView struct {
	ID   string
	Text string
}

func (ChosenOptions) isAnswer()    {}
func (MultipleChoiceView) isView() {}

// Problems lists what keeps the exercise from being published.
func (m MultipleChoice) Problems() []Problem {
	var list problemList
	if len(m.Options) < minChoices {
		list.add(TooFew, "options")
	}
	if len(m.correctIDs()) == 0 {
		list.add(NoSolution, "options")
	}

	ids, texts := textSet{}, textSet{}
	for i, option := range m.Options {
		list.requireUnique(ids, option.ID, "options[%d].id", i)
		list.requireUnique(texts, option.Text, "options[%d].text", i)
	}
	return list.problems
}

// Grade reports whether answer holds every correct option and nothing else.
func (m MultipleChoice) Grade(answer Answer) (bool, error) {
	chosen, ok := answer.(ChosenOptions)
	if !ok {
		return false, ErrUnfitAnswer
	}

	ids := textSet{}
	for _, option := range m.Options {
		ids.add(option.ID)
	}
	seen := textSet{}
	for _, id := range chosen {
		if !ids.has(id) || seen.has(id) {
			return false, ErrUnfitAnswer
		}
		seen.add(id)
	}

	return maps.Equal(seen, newTextSet(m.correctIDs()...)), nil
}

// View returns the options sorted by text.
func (m MultipleChoice) View() View {
	options := make([]OptionView, len(m.Options))
	for i, option := range m.Options {
		options[i] = OptionView{
			ID:   option.ID,
			Text: option.Text,
		}
	}
	slices.SortFunc(options, func(a, b OptionView) int { return cmp.Compare(a.Text, b.Text) })
	return MultipleChoiceView{
		Options:        options,
		ChoosesSeveral: len(m.correctIDs()) > 1,
	}
}

func (m MultipleChoice) correctIDs() []string {
	var ids []string
	for _, option := range m.Options {
		if option.Correct {
			ids = append(ids, option.ID)
		}
	}
	return ids
}
