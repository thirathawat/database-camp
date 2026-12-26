package course

import (
	"cmp"
	"slices"
)

// DiagramDesign asks the learner to complete a diagram.
type DiagramDesign struct {
	Solution Diagram
	// Given is the part of the solution that is shown from the start.
	Given Diagram
	// DecoyTables and DecoyColumns are names that belong nowhere.
	DecoyTables  []string
	DecoyColumns []string
	// ShowsGaps tells the learner how many tables, columns and relationships to
	// find. Without it they see only the given parts and add the others.
	ShowsGaps bool
}

// DiagramDesignView is what a learner sees of a DiagramDesign.
type DiagramDesignView struct {
	// Start is what the learner begins with. An empty name is a gap.
	Start     Diagram
	Tables    []string
	Columns   []string
	ShowsGaps bool
}

func (DiagramDesignView) isView() {}

// Problems lists what keeps the exercise from being published.
func (d DiagramDesign) Problems() []Problem {
	var list problemList
	list.addAll(d.Solution.problems(), "solution")
	tables, columns := textSet{}, textSet{}
	for i, table := range d.Solution.Tables {
		if len(table.Columns) == 0 {
			list.add(TooFew, "solution.tables[%d].columns", i)
		}
		tables.add(table.Name)
		for _, column := range table.Columns {
			columns.add(column.Name)
		}
	}

	d.addGivenProblems(&list)
	for i, decoy := range d.DecoyTables {
		list.requireUnique(tables, decoy, "decoyTables[%d]", i)
	}
	for i, decoy := range d.DecoyColumns {
		list.requireUnique(columns, decoy, "decoyColumns[%d]", i)
	}
	return list.problems
}

// addGivenProblems adds what is given but not part of the solution, or that
// everything is given.
func (d DiagramDesign) addGivenProblems(list *problemList) {
	if d.isSolvedBy(d.Given) {
		list.add(NothingToDo, "given")
	}

	solution := d.Solution.tablesByName()
	names := textSet{}
	for i, table := range d.Given.Tables {
		list.requireUnique(names, table.Name, "given.tables[%d].name", i)
		if isBlank(table.Name) {
			continue
		}
		want, ok := solution[table.Name]
		if !ok {
			list.add(Unknown, "given.tables[%d].name", i)
			continue
		}
		columns, seen := want.columnsByName(), textSet{}
		for j, column := range table.Columns {
			list.requireUnique(seen, column.Name, "given.tables[%d].columns[%d].name", i, j)
			switch want, ok := columns[column.Name]; {
			case isBlank(column.Name):
			case !ok:
				list.add(Unknown, "given.tables[%d].columns[%d].name", i, j)
			case column.IsPrimaryKey && !want.IsPrimaryKey || column.IsForeignKey && !want.IsForeignKey:
				list.add(WrongMark, "given.tables[%d].columns[%d]", i, j)
			}
		}
	}

	relationships := d.Solution.relationshipsByPair()
	seen := map[tablePair]bool{}
	for i, relationship := range d.Given.Relationships {
		pair := relationship.pair()
		switch want, ok := relationships[pair]; {
		case !ok || relationship.normalized() != want || !names.has(pair.first) || !names.has(pair.second):
			list.add(Unknown, "given.relationships[%d]", i)
		case seen[pair]:
			list.add(Repeated, "given.relationships[%d]", i)
		}
		seen[pair] = true
	}
}

// Grade reports whether answer is a diagram without flaws.
func (d DiagramDesign) Grade(answer Answer) (bool, error) {
	drawn, ok := answer.(Diagram)
	if !ok {
		return false, ErrUnfitAnswer
	}

	tables, columns := newTextSet(d.DecoyTables...), newTextSet(d.DecoyColumns...)
	for _, table := range d.Solution.Tables {
		tables.add(table.Name)
		for _, column := range table.Columns {
			columns.add(column.Name)
		}
	}
	if !drawn.fits(tables, columns) {
		return false, ErrUnfitAnswer
	}
	return d.isSolvedBy(drawn), nil
}

func (d DiagramDesign) isSolvedBy(diagram Diagram) bool {
	return diagram.IsFilled() && len(diagram.Flaws(d.Solution)) == 0
}

// View returns the given parts, with the gaps when the exercise shows them, and
// the names to choose from sorted by text.
func (d DiagramDesign) View() View {
	tables, columns := newTextSet(d.DecoyTables...), newTextSet(d.DecoyColumns...)
	given := d.Given.tablesByName()
	for _, table := range d.Solution.Tables {
		if _, ok := given[table.Name]; !ok {
			tables.add(table.Name)
		}
		givenColumns := given[table.Name].columnsByName()
		for _, column := range table.Columns {
			if _, ok := givenColumns[column.Name]; !ok {
				columns.add(column.Name)
			}
		}
	}

	start := d.Given
	if d.ShowsGaps {
		start = d.givenWithGaps()
	}
	return DiagramDesignView{
		Start:     start,
		Tables:    tables.sorted(),
		Columns:   columns.sorted(),
		ShowsGaps: d.ShowsGaps,
	}
}

// givenWithGaps returns the given parts followed by one empty part for each
// part to find. Empty tables are sorted by size, so that their place says
// nothing about the solution.
func (d DiagramDesign) givenWithGaps() Diagram {
	solution, given := d.Solution.tablesByName(), d.Given.tablesByName()
	var start Diagram
	for _, table := range d.Given.Tables {
		gaps := len(solution[table.Name].Columns) - len(table.Columns)
		start.Tables = append(start.Tables, Table{
			Name:    table.Name,
			Columns: slices.Concat(table.Columns, make([]Column, gaps)),
		})
	}

	var empty []Table
	for _, table := range d.Solution.Tables {
		if _, ok := given[table.Name]; !ok {
			empty = append(empty, Table{Columns: make([]Column, len(table.Columns))})
		}
	}
	slices.SortFunc(empty, func(a, b Table) int { return cmp.Compare(len(a.Columns), len(b.Columns)) })
	start.Tables = append(start.Tables, empty...)

	// Problems keeps the given parts within the solution, so no count is negative.
	gaps := len(d.Solution.Relationships) - len(d.Given.Relationships)
	start.Relationships = slices.Concat(d.Given.Relationships, make([]Relationship, gaps))
	return start
}
