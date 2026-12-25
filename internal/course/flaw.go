package course

// Flaw is one kind of mistake in a diagram.
type Flaw string

// The flaws a diagram can have. A missing or extra table counts once: its
// columns and relationships are not judged as well.
const (
	MissingTable        Flaw = "MISSING_TABLE"
	ExtraTable          Flaw = "EXTRA_TABLE"
	MissingColumn       Flaw = "MISSING_COLUMN"
	ExtraColumn         Flaw = "EXTRA_COLUMN"
	WrongKey            Flaw = "WRONG_KEY"
	MissingRelationship Flaw = "MISSING_RELATIONSHIP"
	ExtraRelationship   Flaw = "EXTRA_RELATIONSHIP"
	WrongCardinality    Flaw = "WRONG_CARDINALITY"
)

var allFlaws = []Flaw{
	MissingTable, ExtraTable, MissingColumn, ExtraColumn, WrongKey, MissingRelationship, ExtraRelationship, WrongCardinality,
}
