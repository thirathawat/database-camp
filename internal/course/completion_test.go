package course

var keySentence = Completion{
	Blanks: []Blank{
		{ID: "one", Before: "A", After: "identifies a row.", Text: "Primary key"},
		{ID: "two", Before: "A", After: "refers to one.", Text: "Foreign key"},
	},
	Decoys: []string{"Column"},
}

var completionTests = kindTests{
	exercise: keySentence,
	grades: []gradeTest{
		{"every blank", FilledBlanks{"one": "Primary key", "two": "Foreign key"}, true},
		{"swapped", FilledBlanks{"one": "Foreign key", "two": "Primary key"}, false},
		{"one empty", FilledBlanks{"one": "Primary key"}, false},
		{"one filled with nothing", FilledBlanks{"one": "Primary key", "two": ""}, false},
		{"nothing filled", FilledBlanks{}, false},
	},
	unfit: []unfitTest{
		{"unknown blank", FilledBlanks{"three": "Column"}},
		{"unknown blank filled with nothing", FilledBlanks{"three": ""}},
		{"text outside the bank", FilledBlanks{"one": "Index"}},
	},
	problems: []problemsTest{
		{"complete", keySentence, nil},
		{"empty", Completion{}, []Problem{{"blanks", TooFew}}},
		{"nothing to choose between", Completion{Blanks: []Blank{{ID: "one", Before: "A", Text: "key"}}}, []Problem{{"decoys", TooFew}}},
		{"spaces beside a blank", Completion{Blanks: []Blank{{ID: "one", Before: "A ", After: " is a key.", Text: "row"}}, Decoys: []string{"column"}}, nil},
		{"missing parts", Completion{Blanks: []Blank{{}, {ID: "two", After: "row", Text: "key"}}, Decoys: []string{"Column", ""}}, []Problem{
			{"blanks[0].id", Missing}, {"blanks[0].text", Missing}, {"blanks[0].before", Missing}, {"decoys[1]", Missing},
		}},
		{"repeated parts", Completion{Blanks: []Blank{{ID: "one", Before: "A", Text: "key"}, {ID: "one", Before: "B", Text: "key"}}, Decoys: []string{"key", "Column"}}, []Problem{
			{"blanks[1].id", Repeated}, {"decoys[0]", Repeated},
		}},
	},
	views: []viewTest{
		{"complete", keySentence, CompletionView{
			Blanks:   []BlankView{{ID: "one", Before: "A", After: "identifies a row."}, {ID: "two", Before: "A", After: "refers to one."}},
			WordBank: []string{"Column", "Foreign key", "Primary key"},
		}},
	},
}
