package course

var stayDependencies = FunctionalDependencies{
	Dependencies: []Dependency{
		{Determinants: []Term{{Text: "guest_id"}, {Text: "room_id", Given: true}}, Dependent: Term{Text: "price"}},
		{Determinants: []Term{{Text: "guest_id"}}, Dependent: Term{Text: "first_name"}},
	},
	Decoys: []string{"phone"},
}

var stayDependenciesWithGaps = FunctionalDependencies{
	Dependencies: stayDependencies.Dependencies,
	Decoys:       stayDependencies.Decoys,
	ShowsGaps:    true,
}

var functionalDependenciesTests = kindTests{
	exercise: stayDependencies,
	grades: []gradeTest{
		{"every dependency", AnsweredDependencies{{[]string{"guest_id", "room_id"}, "price"}, {[]string{"guest_id"}, "first_name"}}, true},
		{"another order", AnsweredDependencies{{[]string{"guest_id"}, "first_name"}, {[]string{"room_id", "guest_id"}, "price"}}, true},
		{"one missing", AnsweredDependencies{{[]string{"guest_id"}, "first_name"}}, false},
		{"one too many", AnsweredDependencies{{[]string{"guest_id", "room_id"}, "price"}, {[]string{"guest_id"}, "first_name"}, {[]string{"guest_id"}, "phone"}}, false},
		{"a determinant missing", AnsweredDependencies{{[]string{"room_id"}, "price"}, {[]string{"guest_id"}, "first_name"}}, false},
		{"determinant and dependent swapped", AnsweredDependencies{{[]string{"guest_id", "room_id"}, "price"}, {[]string{"first_name"}, "guest_id"}}, false},
		{"determinant not filled in", AnsweredDependencies{{[]string{"guest_id", "room_id", ""}, "price"}, {[]string{"guest_id"}, "first_name"}}, false},
		{"two not filled in", AnsweredDependencies{{[]string{""}, ""}, {[]string{""}, ""}}, false},
		{"two alike but not filled in", AnsweredDependencies{{[]string{"guest_id", "", ""}, "price"}, {[]string{"guest_id", "", ""}, "price"}}, false},
		{"two alike without determinants", AnsweredDependencies{{nil, "price"}, {nil, "price"}}, false},
		{"nothing", AnsweredDependencies{}, false},
	},
	unfit: []unfitTest{
		{"unknown determinant", AnsweredDependencies{{[]string{"email"}, "price"}}},
		{"unknown dependent", AnsweredDependencies{{[]string{"guest_id"}, "email"}}},
		{"repeated determinant", AnsweredDependencies{{[]string{"guest_id", "guest_id"}, "price"}}},
		{"repeated dependency", AnsweredDependencies{{[]string{"guest_id", "room_id"}, "price"}, {[]string{"room_id", "guest_id"}, "price"}}},
	},
	problems: []problemsTest{
		{"complete", stayDependencies, nil},
		{"one gap and one decoy", FunctionalDependencies{Dependencies: []Dependency{{Determinants: []Term{{Text: "a"}}, Dependent: Term{Text: "b", Given: true}}}, Decoys: []string{"c"}}, nil},
		{"dependencies without a text", FunctionalDependencies{Dependencies: []Dependency{{Determinants: []Term{{}}}, {Determinants: []Term{{}}}}, Decoys: []string{"c", "d"}}, []Problem{
			{"dependencies[0].determinants[0].text", Missing}, {"dependencies[0].dependent.text", Missing},
			{"dependencies[1].determinants[0].text", Missing}, {"dependencies[1].dependent.text", Missing},
		}},
		{"empty", FunctionalDependencies{}, []Problem{{"dependencies", TooFew}}},
		{"nothing to choose between", FunctionalDependencies{Dependencies: []Dependency{{Determinants: []Term{{Text: "a"}}, Dependent: Term{Text: "b", Given: true}}}}, []Problem{{"decoys", TooFew}}},
		{"nothing to do", FunctionalDependencies{Dependencies: []Dependency{{Determinants: []Term{{Text: "a", Given: true}}, Dependent: Term{Text: "b", Given: true}}}, Decoys: []string{"c", "d"}}, []Problem{{"dependencies", NothingToDo}}},
		{"missing parts", FunctionalDependencies{Dependencies: []Dependency{{Dependent: Term{Text: "b"}}, {Determinants: []Term{{}}}}, Decoys: []string{"c", ""}}, []Problem{
			{"dependencies[0].determinants", TooFew}, {"dependencies[1].determinants[0].text", Missing}, {"dependencies[1].dependent.text", Missing}, {"decoys[1]", Missing},
		}},
		{"repeated parts", FunctionalDependencies{
			Dependencies: []Dependency{
				{Determinants: []Term{{Text: "a"}, {Text: "a"}}, Dependent: Term{Text: "b"}},
				{Determinants: []Term{{Text: "a"}}, Dependent: Term{Text: "a"}},
				{Determinants: []Term{{Text: "a"}, {Text: "b"}}, Dependent: Term{Text: "c"}},
				{Determinants: []Term{{Text: "b"}, {Text: "a"}}, Dependent: Term{Text: "c", Given: true}},
			},
			Decoys: []string{"c", "a"},
		}, []Problem{
			{"dependencies[0].determinants[1].text", Repeated}, {"dependencies[1].dependent.text", Repeated}, {"dependencies[3]", Repeated}, {"decoys[0]", Repeated}, {"decoys[1]", Repeated},
		}},
	},
	views: []viewTest{
		{"without gaps", stayDependencies, FunctionalDependenciesView{
			Dependencies: []DependencyView{{Determinants: []string{"room_id"}}},
			WordBank:     []string{"first_name", "guest_id", "phone", "price"},
		}},
		{"dependent given", FunctionalDependencies{Dependencies: []Dependency{{Determinants: []Term{{Text: "guest_id"}}, Dependent: Term{Text: "price", Given: true}}}}, FunctionalDependenciesView{
			Dependencies: []DependencyView{{Dependent: "price"}},
			WordBank:     []string{"guest_id"},
		}},
		{"with gaps", stayDependenciesWithGaps, FunctionalDependenciesView{
			Dependencies: []DependencyView{{Determinants: []string{"room_id", ""}}, {Determinants: []string{""}}},
			WordBank:     []string{"first_name", "guest_id", "phone", "price"},
			ShowsGaps:    true,
		}},
	},
}
