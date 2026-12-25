package course

// Topic is a part of the course, such as normalization.
type Topic struct {
	Title   string
	Summary string
	// Position orders the topics.
	Position int
}

func (t Topic) problems() []Problem {
	var list problemList
	list.requirePresent(t.Title, "title")
	return list.problems
}
