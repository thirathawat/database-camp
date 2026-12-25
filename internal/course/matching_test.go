package course

var keyMeanings = Matching{
	Pairs:  []Pair{{"Primary key", "identifies a row"}, {"Foreign key", "refers to a row"}, {"Reference", "refers to a row"}},
	Decoys: []string{"counts rows"},
}

var matchingTests = kindTests{
	exercise: keyMeanings,
	grades: []gradeTest{
		{"every pair", ChosenPairs{{"Primary key", "identifies a row"}, {"Foreign key", "refers to a row"}, {"Reference", "refers to a row"}}, true},
		{"another order", ChosenPairs{{"Reference", "refers to a row"}, {"Foreign key", "refers to a row"}, {"Primary key", "identifies a row"}}, true},
		{"one missing", ChosenPairs{{"Primary key", "identifies a row"}, {"Foreign key", "refers to a row"}}, false},
		{"a decoy", ChosenPairs{{"Primary key", "counts rows"}, {"Foreign key", "refers to a row"}, {"Reference", "refers to a row"}}, false},
		{"one paired with nothing", ChosenPairs{{"Primary key", "identifies a row"}, {"Foreign key", ""}, {"Reference", "refers to a row"}}, false},
		{"nothing paired", ChosenPairs{}, false},
	},
	unfit: []unfitTest{
		{"unknown left", ChosenPairs{{"Index", "refers to a row"}}},
		{"unknown right", ChosenPairs{{"Primary key", "sorts rows"}}},
		{"left paired twice", ChosenPairs{{"Primary key", "identifies a row"}, {"Primary key", "counts rows"}}},
	},
	problems: []problemsTest{
		{"complete", keyMeanings, nil},
		{"empty", Matching{}, []Problem{{"pairs", TooFew}}},
		{"only decoys", Matching{Decoys: []string{"1", "2"}}, []Problem{{"pairs", TooFew}}},
		{"nothing to choose between", Matching{Pairs: []Pair{{"A", "1"}, {"B", "1"}}}, []Problem{{"decoys", TooFew}}},
		{"spaces around a text", Matching{Pairs: []Pair{{" A", "1 "}}, Decoys: []string{"2 "}}, []Problem{
			{"pairs[0].left", Padded}, {"pairs[0].right", Padded}, {"decoys[0]", Padded},
		}},
		{"one pair and a decoy", Matching{Pairs: []Pair{{"A", "1"}}, Decoys: []string{"2"}}, nil},
		{"missing parts", Matching{Pairs: []Pair{{"", "1"}, {"B", ""}, {"C", "3"}}, Decoys: []string{""}}, []Problem{
			{"pairs[0].left", Missing}, {"pairs[1].right", Missing}, {"decoys[0]", Missing},
		}},
		{"repeated parts", Matching{Pairs: []Pair{{"A", "1"}, {"A", "2"}}, Decoys: []string{"1", "3", "3"}}, []Problem{
			{"pairs[1].left", Repeated}, {"decoys[0]", Repeated}, {"decoys[2]", Repeated},
		}},
	},
	views: []viewTest{
		{"complete", keyMeanings, MatchingView{
			Lefts:  []string{"Foreign key", "Primary key", "Reference"},
			Rights: []string{"counts rows", "identifies a row", "refers to a row"},
		}},
	},
}
