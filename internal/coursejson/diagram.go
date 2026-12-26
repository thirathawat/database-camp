package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type diagramJSON struct {
	Tables        []tableJSON        `json:"tables"`
	Relationships []relationshipJSON `json:"relationships"`
}

type tableJSON struct {
	Name    string       `json:"name"`
	Columns []columnJSON `json:"columns"`
}

type columnJSON struct {
	Name         string `json:"name"`
	IsPrimaryKey bool   `json:"isPrimaryKey"`
	IsForeignKey bool   `json:"isForeignKey"`
}

type relationshipJSON struct {
	From        string             `json:"from"`
	To          string             `json:"to"`
	Cardinality course.Cardinality `json:"cardinality"`
}

func newDiagramJSON(diagram course.Diagram) diagramJSON {
	return diagramJSON{
		Tables: convertAll(diagram.Tables, func(table course.Table) tableJSON {
			return tableJSON{
				Name:    table.Name,
				Columns: convertAll(table.Columns, func(column course.Column) columnJSON { return columnJSON(column) }),
			}
		}),
		Relationships: convertAll(diagram.Relationships, func(r course.Relationship) relationshipJSON { return relationshipJSON(r) }),
	}
}

func (d diagramJSON) diagram() course.Diagram {
	return course.Diagram{
		Tables: convertAll(d.Tables, func(table tableJSON) course.Table {
			return course.Table{
				Name:    table.Name,
				Columns: convertAll(table.Columns, func(column columnJSON) course.Column { return course.Column(column) }),
			}
		}),
		Relationships: convertAll(d.Relationships, func(r relationshipJSON) course.Relationship { return course.Relationship(r) }),
	}
}
