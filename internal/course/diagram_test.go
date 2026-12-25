package course

import (
	"slices"
	"testing"
)

// hotel returns a right diagram that a test can change.
func hotel() Diagram {
	return Diagram{
		Tables: []Table{
			{Name: "guest", Columns: []Column{{Name: "guest_id", IsPrimaryKey: true}, {Name: "first_name"}}},
			{Name: "stay", Columns: []Column{{Name: "stay_id", IsPrimaryKey: true}, {Name: "guest_id", IsForeignKey: true}}},
			{Name: "room", Columns: []Column{{Name: "room_id", IsPrimaryKey: true}}},
		},
		Relationships: []Relationship{
			{From: "guest", To: "stay", Cardinality: OneToMany},
			{From: "stay", To: "room", Cardinality: ManyToMany},
		},
	}
}

func changedHotel(change func(*Diagram)) Diagram {
	diagram := hotel()
	change(&diagram)
	return diagram
}

func TestDiagramFlaws(t *testing.T) {
	tests := []struct {
		name    string
		diagram Diagram
		want    []Flaw
	}{
		{"right", hotel(), nil},
		{"another order", changedHotel(func(d *Diagram) {
			slices.Reverse(d.Tables)
			slices.Reverse(d.Tables[2].Columns)
			slices.Reverse(d.Relationships)
		}), nil},
		{"symmetric relationship turned around", changedHotel(func(d *Diagram) {
			d.Relationships[1] = Relationship{From: "room", To: "stay", Cardinality: ManyToMany}
		}), nil},
		{"table missing with its relationship", changedHotel(func(d *Diagram) {
			d.Tables = d.Tables[:2]
			d.Relationships = d.Relationships[:1]
		}), []Flaw{MissingTable}},
		{"table too many with a relationship", changedHotel(func(d *Diagram) {
			d.Tables = append(d.Tables, Table{Name: "invoice"})
			d.Relationships = append(d.Relationships, Relationship{From: "stay", To: "invoice", Cardinality: OneToOne})
		}), []Flaw{ExtraTable}},
		{"column missing", changedHotel(func(d *Diagram) { d.Tables[0].Columns = d.Tables[0].Columns[:1] }), []Flaw{MissingColumn}},
		{"column too many", changedHotel(func(d *Diagram) {
			d.Tables[0].Columns = append(d.Tables[0].Columns, Column{Name: "phone", IsForeignKey: true})
		}), []Flaw{ExtraColumn}},
		{"primary key not marked", changedHotel(func(d *Diagram) { d.Tables[0].Columns[0].IsPrimaryKey = false }), []Flaw{WrongKey}},
		{"foreign key marked", changedHotel(func(d *Diagram) { d.Tables[0].Columns[0].IsForeignKey = true }), []Flaw{WrongKey}},
		{"relationship missing", changedHotel(func(d *Diagram) { d.Relationships = d.Relationships[1:] }), []Flaw{MissingRelationship}},
		{"relationship too many", changedHotel(func(d *Diagram) {
			d.Relationships = append(d.Relationships, Relationship{From: "guest", To: "room", Cardinality: OneToOne})
		}), []Flaw{ExtraRelationship}},
		{"wrong cardinality", changedHotel(func(d *Diagram) { d.Relationships[0].Cardinality = OneToOne }), []Flaw{WrongCardinality}},
		{"wrong direction", changedHotel(func(d *Diagram) {
			d.Relationships[0] = Relationship{From: "stay", To: "guest", Cardinality: OneToMany}
		}), []Flaw{WrongCardinality}},
		{"several", changedHotel(func(d *Diagram) {
			d.Tables[0].Columns[0].IsPrimaryKey = false
			d.Tables = d.Tables[:2]
			d.Relationships = nil
		}), []Flaw{MissingRelationship, MissingTable, WrongKey}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.diagram.Flaws(hotel()); !slices.Equal(got, tt.want) {
				t.Errorf("Flaws() = %v, want %v", got, tt.want)
			}
			if named, err := (PeerReview{}).Grade(NamedFlaws(tt.want), tt.diagram, hotel()); !named || err != nil {
				t.Errorf("Grade(%v) = %t, %v, want true, nil", tt.want, named, err)
			}
		})
	}
}

func TestDiagramIsFilled(t *testing.T) {
	tests := []struct {
		name    string
		diagram Diagram
		want    bool
	}{
		{"filled", hotel(), true},
		{"nothing", Diagram{}, false},
		{"table without a name", changedHotel(func(d *Diagram) { d.Tables[0].Name = "" }), false},
		{"column without a name", changedHotel(func(d *Diagram) { d.Tables[0].Columns[0].Name = "" }), false},
		{"relationship from nothing", changedHotel(func(d *Diagram) { d.Relationships[0].From = "" }), false},
		{"relationship to nothing", changedHotel(func(d *Diagram) { d.Relationships[0].To = "" }), false},
		{"relationship without cardinality", changedHotel(func(d *Diagram) { d.Relationships[0].Cardinality = "" }), false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.diagram.IsFilled(); got != tt.want {
				t.Errorf("IsFilled() = %t, want %t", got, tt.want)
			}
		})
	}
}
