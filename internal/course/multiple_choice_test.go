package course

var keyColumns = MultipleChoice{Options: []Option{
	{ID: "phone", Text: "phone"},
	{ID: "guest", Text: "guest_id", Correct: true},
	{ID: "card", Text: "citizen_id", Correct: true},
}}

var multipleChoiceTests = kindTests{
	exercise: keyColumns,
	grades: []gradeTest{
		{"every correct option", ChosenOptions{"guest", "card"}, true},
		{"another order", ChosenOptions{"card", "guest"}, true},
		{"one missing", ChosenOptions{"guest"}, false},
		{"one wrong", ChosenOptions{"guest", "phone"}, false},
		{"one too many", ChosenOptions{"guest", "card", "phone"}, false},
		{"nothing chosen", ChosenOptions{}, false},
	},
	unfit: []unfitTest{
		{"unknown option", ChosenOptions{"guest", "email"}},
		{"repeated option", ChosenOptions{"guest", "guest"}},
	},
	problems: []problemsTest{
		{"complete", keyColumns, nil},
		{"empty", MultipleChoice{}, []Problem{{"options", TooFew}, {"options", NoSolution}}},
		{"one option", MultipleChoice{Options: []Option{{ID: "a", Text: "A", Correct: true}}}, []Problem{{"options", TooFew}}},
		{"nothing correct", MultipleChoice{Options: []Option{{ID: "a", Text: "A"}, {ID: "b", Text: "B"}}}, []Problem{{"options", NoSolution}}},
		{"missing parts", MultipleChoice{Options: []Option{{Correct: true}, {ID: "b", Text: " "}}}, []Problem{
			{"options[0].id", Missing}, {"options[0].text", Missing}, {"options[1].text", Missing},
		}},
		{"repeated parts", MultipleChoice{Options: []Option{{ID: "a", Text: "A", Correct: true}, {ID: "a", Text: "A"}}}, []Problem{
			{"options[1].id", Repeated}, {"options[1].text", Repeated},
		}},
	},
	views: []viewTest{
		{"several correct", keyColumns, MultipleChoiceView{
			Options:        []OptionView{{ID: "card", Text: "citizen_id"}, {ID: "guest", Text: "guest_id"}, {ID: "phone", Text: "phone"}},
			ChoosesSeveral: true,
		}},
		{"one correct", MultipleChoice{Options: []Option{{ID: "a", Text: "A", Correct: true}, {ID: "b", Text: "B"}}}, MultipleChoiceView{
			Options: []OptionView{{ID: "a", Text: "A"}, {ID: "b", Text: "B"}},
		}},
	},
}
