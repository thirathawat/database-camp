package course

var hotelDesign = DiagramDesign{
	Solution: hotel(),
	Given: Diagram{
		Tables:        []Table{{Name: "guest", Columns: []Column{{Name: "guest_id"}}}},
		Relationships: nil,
	},
	DecoyTables:  []string{"invoice"},
	DecoyColumns: []string{"phone"},
}

var hotelDesignWithGaps = DiagramDesign{
	Solution:     hotel(),
	Given:        hotelDesign.Given,
	DecoyTables:  hotelDesign.DecoyTables,
	DecoyColumns: hotelDesign.DecoyColumns,
	ShowsGaps:    true,
}

func changedDesign(change func(*DiagramDesign)) DiagramDesign {
	design := DiagramDesign{Solution: hotel(), DecoyTables: []string{"invoice"}, DecoyColumns: []string{"phone"}}
	change(&design)
	return design
}

var diagramDesignTests = kindTests{
	exercise: hotelDesign,
	grades: []gradeTest{
		{"right", hotel(), true},
		{"flawed", changedHotel(func(d *Diagram) { d.Tables[1].Columns[1].IsForeignKey = false }), false},
		{"nothing", Diagram{}, false},
		{"two tables without a name", changedHotel(func(d *Diagram) { d.Tables = append(d.Tables, Table{}, Table{}) }), false},
		{"two columns without a name", changedHotel(func(d *Diagram) { d.Tables[0].Columns = append(d.Tables[0].Columns, Column{}, Column{}) }), false},
		{"two relationships to nothing", changedHotel(func(d *Diagram) {
			d.Relationships = append(d.Relationships, Relationship{From: "guest"}, Relationship{From: "guest"})
		}), false},
		{"relationship without cardinality", changedHotel(func(d *Diagram) { d.Relationships[0].Cardinality = "" }), false},
	},
	unfit: []unfitTest{
		{"unknown table", changedHotel(func(d *Diagram) { d.Tables = append(d.Tables, Table{Name: "payment"}) })},
		{"unknown column", changedHotel(func(d *Diagram) { d.Tables[0].Columns[1].Name = "email" })},
		{"repeated table", changedHotel(func(d *Diagram) { d.Tables = append(d.Tables, Table{Name: "guest"}) })},
		{"repeated column", changedHotel(func(d *Diagram) { d.Tables[0].Columns[1].Name = "guest_id" })},
		{"relationship from a table that is not there", changedHotel(func(d *Diagram) { d.Relationships[0].From = "invoice" })},
		{"relationship to a table that is not there", changedHotel(func(d *Diagram) { d.Relationships[0].To = "invoice" })},
		{"unknown cardinality", changedHotel(func(d *Diagram) { d.Relationships[0].Cardinality = "FEW" })},
		{"pair related twice", changedHotel(func(d *Diagram) {
			d.Relationships = append(d.Relationships, Relationship{From: "stay", To: "guest", Cardinality: OneToOne})
		})},
	},
	problems: []problemsTest{
		{"complete", hotelDesign, nil},
		{"only the keys to do", changedDesign(func(d *DiagramDesign) {
			d.Given = hotel()
			d.Given.Tables[0].Columns[0].IsPrimaryKey = false
		}), nil},
		{"empty", DiagramDesign{}, []Problem{{"solution.tables", TooFew}}},
		{"nothing to do", changedDesign(func(d *DiagramDesign) { d.Given = hotel() }), []Problem{{"given", NothingToDo}}},
		{"table without columns", changedDesign(func(d *DiagramDesign) { d.Solution.Tables[2].Columns = nil }), []Problem{{"solution.tables[2].columns", TooFew}}},
		{"missing parts", changedDesign(func(d *DiagramDesign) {
			d.Solution.Tables[2].Name = ""
			d.Solution.Tables[2].Columns[0].Name = " "
			d.Solution.Relationships = []Relationship{{}, {}}
			d.DecoyTables[0], d.DecoyColumns[0] = "", ""
		}), []Problem{
			{"solution.tables[2].name", Missing},
			{"solution.tables[2].columns[0].name", Missing},
			{"solution.relationships[0].from", Missing},
			{"solution.relationships[0].to", Missing},
			{"solution.relationships[0].cardinality", Missing},
			{"solution.relationships[1].from", Missing},
			{"solution.relationships[1].to", Missing},
			{"solution.relationships[1].cardinality", Missing},
			{"decoyTables[0]", Missing},
			{"decoyColumns[0]", Missing},
		}},
		{"repeated parts", changedDesign(func(d *DiagramDesign) {
			d.Solution.Tables[1].Name = "guest"
			d.Solution.Tables[0].Columns[1].Name = "guest_id"
			d.Solution.Relationships = []Relationship{{"guest", "room", OneToMany}, {"room", "guest", OneToOne}}
			d.DecoyTables[0], d.DecoyColumns[0] = "room", "room_id"
		}), []Problem{
			{"solution.tables[0].columns[1].name", Repeated},
			{"solution.tables[1].name", Repeated},
			{"solution.relationships[1]", Repeated},
			{"decoyTables[0]", Repeated},
			{"decoyColumns[0]", Repeated},
		}},
		{"unknown parts", changedDesign(func(d *DiagramDesign) {
			d.Solution.Relationships = []Relationship{{"guest", "invoice", "FEW"}, {"invoice", "guest", OneToOne}}
		}), []Problem{
			{"solution.relationships[0].to", Unknown},
			{"solution.relationships[0].cardinality", Unknown},
			{"solution.relationships[1].from", Unknown},
			{"solution.relationships[1]", Repeated},
		}},
		{"given parts outside the solution", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{
				Tables: []Table{
					{Name: "guest", Columns: []Column{{Name: "phone"}, {Name: "first_name", IsPrimaryKey: true}, {Name: "guest_id", IsForeignKey: true}}},
					{Name: "stay"},
					{Name: "invoice", Columns: []Column{{Name: "total"}}},
				},
				Relationships: []Relationship{{"guest", "stay", OneToOne}, {"guest", "room", OneToOne}},
			}
		}), []Problem{
			{"given.tables[0].columns[0].name", Unknown},
			{"given.tables[0].columns[1]", WrongMark},
			{"given.tables[0].columns[2]", WrongMark},
			{"given.tables[2].name", Unknown},
			{"given.relationships[0]", Unknown},
			{"given.relationships[1]", Unknown},
		}},
		{"given relationship twice", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{Tables: hotel().Tables, Relationships: []Relationship{{"stay", "room", ManyToMany}, {"room", "stay", ManyToMany}}}
		}), []Problem{{"given.relationships[1]", Repeated}}},
		{"given relationship from a table that is not given", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{Tables: hotel().Tables[1:], Relationships: hotel().Relationships}
		}), []Problem{{"given.relationships[0]", Unknown}}},
		{"given relationship to a table that is not given", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{Tables: hotel().Tables[:2], Relationships: hotel().Relationships}
		}), []Problem{{"given.relationships[1]", Unknown}}},
		{"given parts without a name", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{Tables: []Table{{}, {Name: "guest", Columns: []Column{{}}}}}
		}), []Problem{{"given.tables[0].name", Missing}, {"given.tables[1].columns[0].name", Missing}}},
	},
	views: []viewTest{
		{"without gaps", hotelDesign, DiagramDesignView{
			Start:   Diagram{Tables: []Table{{Name: "guest", Columns: []Column{{Name: "guest_id"}}}}},
			Tables:  []string{"invoice", "room", "stay"},
			Columns: []string{"first_name", "guest_id", "phone", "room_id", "stay_id"},
		}},
		{"with gaps", hotelDesignWithGaps, DiagramDesignView{
			Start: Diagram{
				Tables: []Table{
					{Name: "guest", Columns: []Column{{Name: "guest_id"}, {}}},
					{Columns: []Column{{}}},
					{Columns: []Column{{}, {}}},
				},
				Relationships: []Relationship{{}, {}},
			},
			Tables:    []string{"invoice", "room", "stay"},
			Columns:   []string{"first_name", "guest_id", "phone", "room_id", "stay_id"},
			ShowsGaps: true,
		}},
		{"relationship given", changedDesign(func(d *DiagramDesign) {
			d.Given = Diagram{Tables: hotel().Tables, Relationships: hotel().Relationships[:1]}
			d.ShowsGaps = true
		}), DiagramDesignView{
			Start:     Diagram{Tables: hotel().Tables, Relationships: []Relationship{{"guest", "stay", OneToMany}, {}}},
			Tables:    []string{"invoice"},
			Columns:   []string{"phone"},
			ShowsGaps: true,
		}},
	},
}
