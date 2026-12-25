package coursejson

import (
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func TestDiagramForm(t *testing.T) {
	data := []byte(`{
		"tables": [{"name": "guest", "columns": [{"name": "guest_id", "isPrimaryKey": true, "isForeignKey": false}]}],
		"relationships": [{"from": "guest", "to": "stay", "cardinality": "ONE_TO_MANY"}]
	}`)
	checkForm(t, data, course.Diagram{
		Tables:        []course.Table{{Name: "guest", Columns: []course.Column{{Name: "guest_id", IsPrimaryKey: true}}}},
		Relationships: []course.Relationship{{From: "guest", To: "stay", Cardinality: course.OneToMany}},
	})
}

func TestMarshalWritesEveryFieldOfADiagram(t *testing.T) {
	tests := []struct {
		name    string
		diagram course.Diagram
		want    string
	}{
		{"empty", course.Diagram{}, `{"tables":[],"relationships":[]}`},
		{
			"empty parts",
			course.Diagram{Tables: []course.Table{{}, {Columns: []course.Column{{}}}}, Relationships: []course.Relationship{{}}},
			`{"tables":[{"name":"","columns":[]},{"name":"","columns":[{"name":"","isPrimaryKey":false,"isForeignKey":false}]}],"relationships":[{"from":"","to":"","cardinality":""}]}`,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Marshal(tt.diagram)
			if err != nil || string(got) != tt.want {
				t.Errorf("Marshal() = %s, %v, want %s", got, err, tt.want)
			}
		})
	}
}
