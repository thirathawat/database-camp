package course

var relationshipKinds = Grouping{Groups: []Group{
	{Name: "One to many", Items: []string{"Guest and stay", "Author and post"}},
	{Name: "One to one", Items: []string{"Person and passport"}},
	{Name: "Many to many"},
}}

var groupingTests = kindTests{
	exercise: relationshipKinds,
	grades: []gradeTest{
		{"every item", PlacedItems{"Person and passport": "One to one", "Author and post": "One to many", "Guest and stay": "One to many"}, true},
		{"one in the wrong group", PlacedItems{"Person and passport": "Many to many", "Author and post": "One to many", "Guest and stay": "One to many"}, false},
		{"one not placed", PlacedItems{"Author and post": "One to many", "Guest and stay": "One to many"}, false},
		{"one placed nowhere", PlacedItems{"Person and passport": "", "Author and post": "One to many", "Guest and stay": "One to many"}, false},
		{"nothing placed", PlacedItems{}, false},
	},
	unfit: []unfitTest{
		{"unknown item", PlacedItems{"Cat and dog": "One to one"}},
		{"unknown group", PlacedItems{"Guest and stay": "Zero to one"}},
	},
	problems: []problemsTest{
		{"complete", relationshipKinds, nil},
		{"empty", Grouping{}, []Problem{{"groups", TooFew}, {"groups", NoSolution}}},
		{"no items", Grouping{Groups: []Group{{Name: "A"}, {Name: "B"}}}, []Problem{{"groups", NoSolution}}},
		{"one group", Grouping{Groups: []Group{{Name: "A", Items: []string{"1"}}}}, []Problem{{"groups", TooFew}}},
		{"missing parts", Grouping{Groups: []Group{{Items: []string{"1", ""}}, {Name: "B"}}}, []Problem{
			{"groups[0].name", Missing}, {"groups[0].items[1]", Missing},
		}},
		{"repeated parts", Grouping{Groups: []Group{{Name: "A", Items: []string{"1"}}, {Name: "A", Items: []string{"1"}}}}, []Problem{
			{"groups[1].name", Repeated}, {"groups[1].items[0]", Repeated},
		}},
	},
	views: []viewTest{
		{"complete", relationshipKinds, GroupingView{
			Groups: []string{"Many to many", "One to many", "One to one"},
			Items:  []string{"Author and post", "Guest and stay", "Person and passport"},
		}},
	},
}
