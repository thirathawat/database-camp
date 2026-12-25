package course

import (
	"maps"
	"slices"
)

// textSet is a set of texts, such as the choices in a word bank.
type textSet map[string]struct{}

func newTextSet(texts ...string) textSet {
	set := make(textSet, len(texts))
	for _, text := range texts {
		set.add(text)
	}
	return set
}

func (s textSet) add(text string) {
	s[text] = struct{}{}
}

func (s textSet) has(text string) bool {
	_, ok := s[text]
	return ok
}

// allows reports whether an answer can hold text: it is in the set, or empty
// because the part is not filled in.
func (s textSet) allows(text string) bool {
	return text == "" || s.has(text)
}

// addOffered adds text and reports whether that was allowed: text has to be
// offered and new. An empty text stands for a part that is not filled in, which
// is always allowed and never added.
func (s textSet) addOffered(text string, offered textSet) bool {
	if text == "" {
		return true
	}
	if !offered.has(text) || s.has(text) {
		return false
	}
	s.add(text)
	return true
}

// sorted returns the texts in an order that says nothing about the solution.
func (s textSet) sorted() []string {
	return slices.Sorted(maps.Keys(s))
}
