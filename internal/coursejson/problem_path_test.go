package coursejson

import (
	"context"
	"errors"
	"slices"
	"strconv"
	"strings"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

// heldStore holds one document, which is enough for an editor to check it.
type heldStore[T any] struct {
	course.Store[T]
	id      string
	content T
}

func (s heldStore[T]) Find(context.Context, string) (course.Document[T], error) {
	return course.Document[T]{ID: s.id, Content: s.content}, nil
}

func (s heldStore[T]) List(context.Context) ([]course.Document[T], error) {
	return []course.Document[T]{{ID: s.id, Content: s.content}}, nil
}

func refusedPaths(t *testing.T, err error) []string {
	t.Helper()
	var incomplete *course.IncompleteError
	if !errors.As(err, &incomplete) {
		t.Fatalf("error = %v, want an IncompleteError", err)
	}
	paths := make([]string, len(incomplete.Problems))
	for i, problem := range incomplete.Problems {
		paths[i] = problem.Path
	}
	return paths
}

func lessonPaths(t *testing.T, lesson course.Lesson) []string {
	t.Helper()
	library := course.Library{Topics: heldStore[course.Topic]{id: "design"}, Lessons: heldStore[course.Lesson]{content: lesson}}
	_, err := library.LessonEditor().Publish(t.Context(), "", 0)
	return refusedPaths(t, err)
}

func examPaths(t *testing.T, exam course.Exam) []string {
	t.Helper()
	library := course.Library{Topics: heldStore[course.Topic]{id: "design"}, Exams: heldStore[course.Exam]{content: exam}}
	_, err := library.ExamEditor().Publish(t.Context(), "", 0)
	return refusedPaths(t, err)
}

// leadsToField reports whether path, such as "options[1].text", leads to a
// field or an element that data has.
func leadsToField(t *testing.T, data []byte, path string) bool {
	t.Helper()
	value := jsonValue(t, data)
	for part := range strings.SplitSeq(strings.NewReplacer("[", ".", "]", "").Replace(path), ".") {
		switch node := value.(type) {
		case map[string]any:
			next, ok := node[part]
			if !ok {
				return false
			}
			value = next
		case []any:
			i, err := strconv.Atoi(part)
			if err != nil || i >= len(node) {
				return false
			}
			value = node[i]
		default:
			return false
		}
	}
	return true
}

// checkPaths checks that the problems of content are at want and that each of
// these paths leads to a field of its JSON form.
func checkPaths[T Content](t *testing.T, content T, got, want []string) {
	t.Helper()
	if !slices.Equal(got, want) {
		t.Errorf("problem paths = %q, want %q", got, want)
	}
	data, err := Marshal(content)
	if err != nil {
		t.Fatalf("Marshal() returned error: %v", err)
	}
	for _, path := range got {
		if !leadsToField(t, data, path) {
			t.Errorf("path %q leads to no field of %s", path, data)
		}
	}
}

func TestProblemPathsNameFieldsOfATopic(t *testing.T) {
	_, err := course.Library{Topics: heldStore[course.Topic]{}}.TopicEditor().Create(t.Context(), course.Topic{})
	checkPaths(t, course.Topic{}, refusedPaths(t, err), []string{"title"})
}

func TestProblemPathsNameFieldsOfALesson(t *testing.T) {
	tests := []struct {
		name   string
		lesson course.Lesson
		want   []string
	}{
		{"empty", course.Lesson{}, []string{"topicId", "title", "text", "activities"}},
		{
			"empty activity and hint",
			course.Lesson{VideoURL: "video", Activities: []course.Activity{{Hints: []course.Hint{{Cost: -1}}}}},
			[]string{
				"activities[0].id", "activities[0].hints[0].id", "topicId", "title", "text", "videoUrl",
				"activities[0].title", "activities[0].prompt", "activities[0].points", "activities[0].exercise",
				"activities[0].hints[0].text", "activities[0].hints[0].cost",
			},
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			checkPaths(t, tt.lesson, lessonPaths(t, tt.lesson), tt.want)
		})
	}
}

func TestProblemPathsNameFieldsOfAnExercise(t *testing.T) {
	complete := course.Diagram{Tables: []course.Table{{Name: "a", Columns: []course.Column{{Name: "b"}}}}}
	tests := []struct {
		name     string
		exercise course.Exercise
		want     []string
	}{
		{"multiple choice", course.MultipleChoice{Options: []course.Option{{}}}, []string{"options", "options", "options[0].id", "options[0].text"}},
		{"matching without pairs", course.Matching{}, []string{"pairs"}},
		{"matching", course.Matching{Pairs: []course.Pair{{}}, Decoys: []string{""}}, []string{"decoys", "pairs[0].left", "pairs[0].right", "decoys[0]"}},
		{"completion without blanks", course.Completion{}, []string{"blanks"}},
		{
			"completion", course.Completion{Blanks: []course.Blank{{}}, Decoys: []string{""}},
			[]string{"decoys", "blanks[0].id", "blanks[0].text", "blanks[0].before", "decoys[0]"},
		},
		{"grouping without groups", course.Grouping{}, []string{"groups", "groups"}},
		{"grouping", course.Grouping{Groups: []course.Group{{Items: []string{""}}}}, []string{"groups", "groups[0].name", "groups[0].items[0]"}},
		{"functional dependencies without any", course.FunctionalDependencies{}, []string{"dependencies"}},
		{
			"functional dependencies",
			course.FunctionalDependencies{
				Dependencies: []course.Dependency{
					{},
					{Determinants: []course.Term{{}}},
					{Determinants: []course.Term{{Text: "a"}}, Dependent: course.Term{Text: "b"}},
					{Determinants: []course.Term{{Text: "a"}}, Dependent: course.Term{Text: "b"}},
				},
				Decoys: []string{""},
			},
			[]string{
				"dependencies[0].determinants", "dependencies[0].dependent.text",
				"dependencies[1].determinants[0].text", "dependencies[1].dependent.text", "dependencies[3]", "decoys[0]",
			},
		},
		{"diagram without tables", course.DiagramDesign{}, []string{"solution.tables"}},
		{
			"diagram",
			course.DiagramDesign{
				Solution: course.Diagram{
					Tables: []course.Table{{}, {Name: "a", Columns: []course.Column{{}, {Name: "b"}}}},
					Relationships: []course.Relationship{
						{}, {From: "a", To: "a", Cardinality: course.OneToOne}, {From: "a", To: "a", Cardinality: course.OneToOne},
					},
				},
				Given: course.Diagram{
					Tables:        []course.Table{{}, {Name: "gone"}, {Name: "a", Columns: []course.Column{{}, {Name: "gone"}, {Name: "b", IsPrimaryKey: true}}}},
					Relationships: []course.Relationship{{From: "gone", To: "a"}},
				},
				DecoyTables:  []string{""},
				DecoyColumns: []string{""},
			},
			[]string{
				"solution.tables[0].name", "solution.tables[1].columns[0].name",
				"solution.relationships[0].from", "solution.relationships[0].to", "solution.relationships[0].cardinality",
				"solution.relationships[2]", "solution.tables[0].columns",
				"given.tables[0].name", "given.tables[1].name", "given.tables[2].columns[0].name", "given.tables[2].columns[1].name",
				"given.tables[2].columns[2]", "given.relationships[0]", "decoyTables[0]", "decoyColumns[0]",
			},
		},
		{"diagram with nothing to do", course.DiagramDesign{Solution: complete, Given: complete}, []string{"given"}},
		{"peer review without samples", course.PeerReview{}, []string{"diagramActivityId", "samples"}},
		{
			"peer review",
			course.PeerReview{
				DiagramActivityID: "gone",
				Samples: []course.SampleDiagram{
					{}, {ID: "one", Diagram: course.Diagram{Tables: []course.Table{{Columns: []course.Column{{}}}}, Relationships: []course.Relationship{{}}}},
				},
			},
			[]string{
				"samples[0].id", "samples[0].diagram.tables",
				"samples[1].diagram.tables[0].name", "samples[1].diagram.tables[0].columns[0].name",
				"samples[1].diagram.relationships[0].from", "samples[1].diagram.relationships[0].to",
				"samples[1].diagram.relationships[0].cardinality", "diagramActivityId",
			},
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			lesson := course.Lesson{
				TopicID:    "design",
				Title:      "Design",
				Text:       "Text",
				Activities: []course.Activity{{ID: "one", Title: "One", Prompt: "Which?", Points: 1, Exercise: tt.exercise}},
			}
			want := make([]string, len(tt.want))
			for i, path := range tt.want {
				want[i] = "activities[0].exercise." + path
			}
			checkPaths(t, lesson, lessonPaths(t, lesson), want)
		})
	}
}

func TestProblemPathsNameFieldsOfAnExam(t *testing.T) {
	tests := []struct {
		name string
		exam course.Exam
		want []string
	}{
		{"empty", course.Exam{}, []string{"kind", "title", "instruction", "questions"}},
		{
			"empty question",
			course.Exam{Kind: course.TopicExam, Questions: []course.Question{{}}},
			[]string{"questions[0].id", "topicId", "badge.name", "title", "instruction", "questions[0].prompt", "questions[0].exercise"},
		},
		{
			"placement test",
			course.Exam{
				Kind:        course.PlacementTest,
				TopicID:     "design",
				Badge:       course.Badge{Name: "Starter"},
				Title:       "Start",
				Instruction: "Answer.",
				Questions:   []course.Question{{ID: "one", Prompt: "Which?", Exercise: course.Matching{}}},
			},
			[]string{"topicId", "badge.name", "questions[0].topicId", "questions[0].exercise.pairs"},
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			checkPaths(t, tt.exam, examPaths(t, tt.exam), tt.want)
		})
	}
}
