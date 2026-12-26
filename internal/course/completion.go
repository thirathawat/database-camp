package course

// Completion asks the learner to put the right text into each blank.
type Completion struct {
	Blanks []Blank
	// Decoys are texts in the word bank that belong in no blank.
	Decoys []string
}

// Blank is a gap in a sentence. Text is what belongs in it.
type Blank struct {
	ID     string
	Before string
	After  string
	Text   string
}

// FilledBlanks holds the text a learner chose for each blank, by its ID.
type FilledBlanks map[string]string

// CompletionView is what a learner sees of a Completion.
type CompletionView struct {
	Blanks   []BlankView
	WordBank []string
}

// BlankView is a blank without the text that belongs in it.
type BlankView struct {
	ID     string
	Before string
	After  string
}

func (FilledBlanks) isAnswer() {}
func (CompletionView) isView() {}

// Problems lists what keeps the exercise from being published.
func (c Completion) Problems() []Problem {
	var list problemList
	if len(c.Blanks) == 0 {
		list.add(TooFew, "blanks")
	} else if len(c.wordBank()) < minChoices {
		list.add(TooFew, "decoys")
	}

	ids, texts := textSet{}, textSet{}
	for i, blank := range c.Blanks {
		list.requireUnique(ids, blank.ID, "blanks[%d].id", i)
		list.requireText(blank.Text, "blanks[%d].text", i)
		if isBlank(blank.Before + blank.After) {
			list.add(Missing, "blanks[%d].before", i)
		}
		texts.add(blank.Text)
	}
	for i, decoy := range c.Decoys {
		list.requireUnique(texts, decoy, "decoys[%d]", i)
	}
	return list.problems
}

// Grade reports whether answer fills every blank with its text.
func (c Completion) Grade(answer Answer) (bool, error) {
	filled, ok := answer.(FilledBlanks)
	if !ok {
		return false, ErrUnfitAnswer
	}

	solution := make(map[string]string, len(c.Blanks))
	for _, blank := range c.Blanks {
		solution[blank.ID] = blank.Text
	}
	return gradeChoices(filled, solution, c.wordBank())
}

// View returns the blanks in their order and the word bank sorted by text.
func (c Completion) View() View {
	blanks := make([]BlankView, len(c.Blanks))
	for i, blank := range c.Blanks {
		blanks[i] = BlankView{
			ID:     blank.ID,
			Before: blank.Before,
			After:  blank.After,
		}
	}
	return CompletionView{
		Blanks:   blanks,
		WordBank: c.wordBank().sorted(),
	}
}

func (c Completion) wordBank() textSet {
	bank := newTextSet(c.Decoys...)
	for _, blank := range c.Blanks {
		bank.add(blank.Text)
	}
	return bank
}
