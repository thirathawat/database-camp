package course

import (
	"maps"
	"slices"
)

// Diagram is a design of tables and how they relate. It is also what a learner
// answers to a DiagramDesign, where an empty name or cardinality stands for a
// part that is not filled in.
type Diagram struct {
	Tables        []Table
	Relationships []Relationship
}

// Table is a named list of columns.
type Table struct {
	Name    string
	Columns []Column
}

// Column is a column with its keys. It can be part of both keys.
type Column struct {
	Name         string
	IsPrimaryKey bool
	IsForeignKey bool
}

// Relationship joins two tables. In OneToMany, From is the one.
type Relationship struct {
	From        string
	To          string
	Cardinality Cardinality
}

// Cardinality says how many rows of two tables belong together.
type Cardinality string

// The cardinalities a relationship can have.
const (
	OneToOne   Cardinality = "ONE_TO_ONE"
	OneToMany  Cardinality = "ONE_TO_MANY"
	ManyToMany Cardinality = "MANY_TO_MANY"
)

func (c Cardinality) isKnown() bool {
	return c == OneToOne || c == OneToMany || c == ManyToMany
}

func (Diagram) isAnswer() {}

// IsFilled reports whether the diagram has a table and none of its names and
// cardinalities is empty.
func (d Diagram) IsFilled() bool {
	hasNamelessColumn := func(table Table) bool {
		return slices.ContainsFunc(table.Columns, func(column Column) bool { return column.Name == "" })
	}
	return len(d.Tables) > 0 &&
		!slices.ContainsFunc(d.Tables, func(table Table) bool { return table.Name == "" || hasNamelessColumn(table) }) &&
		!slices.ContainsFunc(d.Relationships, func(r Relationship) bool { return r.From == "" || r.To == "" || r.Cardinality == "" })
}

// Flaws returns what is wrong with the diagram compared with solution, each
// flaw once and in alphabetical order.
func (d Diagram) Flaws(solution Diagram) []Flaw {
	found := map[Flaw]bool{}
	got, want := d.tablesByName(), solution.tablesByName()
	for name, table := range want {
		if _, ok := got[name]; !ok {
			found[MissingTable] = true
			continue
		}
		maps.Copy(found, got[name].flaws(table))
	}
	for name := range got {
		if _, ok := want[name]; !ok {
			found[ExtraTable] = true
		}
	}
	maps.Copy(found, d.relationshipFlaws(solution, func(name string) bool {
		_, isDrawn := got[name]
		_, isWanted := want[name]
		return isDrawn && isWanted
	}))
	return slices.Sorted(maps.Keys(found))
}

// relationshipFlaws compares the relationships between two right tables.
func (d Diagram) relationshipFlaws(solution Diagram, isRight func(table string) bool) map[Flaw]bool {
	found := map[Flaw]bool{}
	got, want := d.relationshipsByPair(), solution.relationshipsByPair()
	for pair, relationship := range want {
		if !isRight(pair.first) || !isRight(pair.second) {
			continue
		}
		switch drawn, ok := got[pair]; {
		case !ok:
			found[MissingRelationship] = true
		case drawn != relationship:
			found[WrongCardinality] = true
		}
	}
	for pair := range got {
		if _, ok := want[pair]; !ok && isRight(pair.first) && isRight(pair.second) {
			found[ExtraRelationship] = true
		}
	}
	return found
}

func (d Diagram) tablesByName() map[string]Table {
	tables := make(map[string]Table, len(d.Tables))
	for _, table := range d.Tables {
		tables[table.Name] = table
	}
	return tables
}

// relationshipsByPair returns the normalized relationships by their two tables.
func (d Diagram) relationshipsByPair() map[tablePair]Relationship {
	relationships := make(map[tablePair]Relationship, len(d.Relationships))
	for _, relationship := range d.Relationships {
		relationships[relationship.pair()] = relationship.normalized()
	}
	return relationships
}

// fits reports whether every filled part of the diagram is offered, nothing is
// repeated and every relationship joins tables of the diagram.
func (d Diagram) fits(tables, columns textSet) bool {
	drawn := textSet{}
	for _, table := range d.Tables {
		if !drawn.addOffered(table.Name, tables) {
			return false
		}
		names := textSet{}
		for _, column := range table.Columns {
			if !names.addOffered(column.Name, columns) {
				return false
			}
		}
	}

	pairs := map[tablePair]bool{}
	for _, relationship := range d.Relationships {
		if !drawn.allows(relationship.From) || !drawn.allows(relationship.To) {
			return false
		}
		if relationship.Cardinality != "" && !relationship.Cardinality.isKnown() {
			return false
		}
		if relationship.From == "" || relationship.To == "" {
			continue
		}
		if pairs[relationship.pair()] {
			return false
		}
		pairs[relationship.pair()] = true
	}
	return true
}

// problems lists what is missing, repeated or unknown.
func (d Diagram) problems() []Problem {
	var list problemList
	if len(d.Tables) == 0 {
		list.add(TooFew, "tables")
	}
	names := textSet{}
	for i, table := range d.Tables {
		list.requireUnique(names, table.Name, "tables[%d].name", i)
		columns := textSet{}
		for j, column := range table.Columns {
			list.requireUnique(columns, column.Name, "tables[%d].columns[%d].name", i, j)
		}
	}

	pairs := map[tablePair]bool{}
	for i, relationship := range d.Relationships {
		list.requireKnown(names.has(relationship.From), relationship.From, "relationships[%d].from", i)
		list.requireKnown(names.has(relationship.To), relationship.To, "relationships[%d].to", i)
		list.requireKnown(relationship.Cardinality.isKnown(), string(relationship.Cardinality), "relationships[%d].cardinality", i)
		if isBlank(relationship.From) || isBlank(relationship.To) {
			continue
		}
		if pairs[relationship.pair()] {
			list.add(Repeated, "relationships[%d]", i)
		}
		pairs[relationship.pair()] = true
	}
	return list.problems
}

func (t Table) flaws(solution Table) map[Flaw]bool {
	found := map[Flaw]bool{}
	got, want := t.columnsByName(), solution.columnsByName()
	for name, column := range want {
		switch drawn, ok := got[name]; {
		case !ok:
			found[MissingColumn] = true
		case drawn != column:
			found[WrongKey] = true
		}
	}
	for name := range got {
		if _, ok := want[name]; !ok {
			found[ExtraColumn] = true
		}
	}
	return found
}

func (t Table) columnsByName() map[string]Column {
	columns := make(map[string]Column, len(t.Columns))
	for _, column := range t.Columns {
		columns[column.Name] = column
	}
	return columns
}

// tablePair names two related tables in alphabetical order.
type tablePair struct {
	first  string
	second string
}

func (r Relationship) pair() tablePair {
	return tablePair{
		first:  min(r.From, r.To),
		second: max(r.From, r.To),
	}
}

// normalized returns the relationship with the tables of a symmetric one in
// alphabetical order, so that equal relationships compare equal.
func (r Relationship) normalized() Relationship {
	if r.Cardinality != OneToMany {
		pair := r.pair()
		r.From, r.To = pair.first, pair.second
	}
	return r
}
