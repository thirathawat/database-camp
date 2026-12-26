package server

import (
	"context"
	"errors"
	"net/http"
	"reflect"
	"strings"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
)

// recordingEditor answers with document or err and records what it was asked.
type recordingEditor[T any] struct {
	document course.Document[T]
	err      error
	calls    []editorCall[T]
}

type editorCall[T any] struct {
	Name     string
	ID       string
	Revision int
	Content  T
}

func (e *recordingEditor[T]) record(call editorCall[T]) (course.Document[T], error) {
	e.calls = append(e.calls, call)
	return e.document, e.err
}

func (e *recordingEditor[T]) List(context.Context) ([]course.Document[T], error) {
	document, err := e.record(editorCall[T]{Name: "List"})
	return []course.Document[T]{document}, err
}

func (e *recordingEditor[T]) Find(_ context.Context, id string) (course.Document[T], error) {
	return e.record(editorCall[T]{Name: "Find", ID: id})
}

func (e *recordingEditor[T]) Create(_ context.Context, content T) (course.Document[T], error) {
	return e.record(editorCall[T]{Name: "Create", Content: content})
}

func (e *recordingEditor[T]) Save(_ context.Context, id string, revision int, content T) (course.Document[T], error) {
	return e.record(editorCall[T]{Name: "Save", ID: id, Revision: revision, Content: content})
}

func (e *recordingEditor[T]) Publish(_ context.Context, id string, revision int) (course.Document[T], error) {
	return e.record(editorCall[T]{Name: "Publish", ID: id, Revision: revision})
}

func (e *recordingEditor[T]) Withdraw(_ context.Context, id string, revision int) (course.Document[T], error) {
	return e.record(editorCall[T]{Name: "Withdraw", ID: id, Revision: revision})
}

func (e *recordingEditor[T]) Delete(_ context.Context, id string, revision int) error {
	_, err := e.record(editorCall[T]{Name: "Delete", ID: id, Revision: revision})
	return err
}

// readContent returns the content of an admin's sample.
func readContent[T coursejson.Content](t *testing.T, name string) T {
	t.Helper()
	body, err := decodeBody[contentRequest](readSample(t, name))
	if err != nil {
		t.Fatal(err)
	}
	content, err := coursejson.Unmarshal[T](body.Content)
	if err != nil {
		t.Fatal(err)
	}
	return content
}

func adminMux[T coursejson.Content](editor editor[T]) http.Handler {
	mux := http.NewServeMux()
	addEditorRoutes(mux.Handle, "/admin/documents", editor)
	addPublicationRoutes(mux.Handle, "/admin/documents", editor)
	return mux
}

func checkEditorRequest[T coursejson.Content](t *testing.T, document course.Document[T], method, path, request string, want editorCall[T], status int, response string) {
	t.Helper()
	editor := &recordingEditor[T]{document: document}
	var body []byte
	if request != "" {
		body = readSample(t, request)
	}
	got := send(t, adminMux(editor), method, path, body)
	if got.Code != status {
		t.Fatalf("%s %s answered %d %s, want %d", method, path, got.Code, got.Body, status)
	}
	if len(editor.calls) != 1 || !reflect.DeepEqual(editor.calls[0], want) {
		t.Errorf("%s %s called %+v, want %+v", method, path, editor.calls, want)
	}
	if response != "" {
		checkJSON(t, got.Body.Bytes(), readSample(t, response))
	} else if got.Body.Len() > 0 {
		t.Errorf("%s %s answered %q, want no body", method, path, got.Body)
	}
}

func TestAdminTopics(t *testing.T) {
	content := readContent[course.Topic](t, "requests/admin-topic")
	document := course.Document[course.Topic]{ID: "design", Content: content, Revision: 1}
	checkEditorRequest(t, document, "GET", "/admin/documents", "", editorCall[course.Topic]{Name: "List"}, 200, "responses/admin-topics")
	checkEditorRequest(t, document, "POST", "/admin/documents", "requests/admin-topic", editorCall[course.Topic]{Name: "Create", Content: content}, 201, "responses/admin-topic")
	checkEditorRequest(t, document, "GET", "/admin/documents/design", "", editorCall[course.Topic]{Name: "Find", ID: "design"}, 200, "responses/admin-topic")
}

func TestAdminLessons(t *testing.T) {
	content := readContent[course.Lesson](t, "requests/admin-lesson")
	document := course.Document[course.Lesson]{ID: "hotel", Content: content, Published: true, WasPublished: true, Revision: 4}
	checkEditorRequest(t, document, "POST", "/admin/documents", "requests/admin-lesson", editorCall[course.Lesson]{Name: "Create", Content: content}, 201, "responses/admin-lesson")
	checkEditorRequest(t, document, "PUT", "/admin/documents/hotel", "requests/admin-lesson-change", editorCall[course.Lesson]{Name: "Save", ID: "hotel", Revision: 3, Content: content}, 200, "responses/admin-lesson")
	checkEditorRequest(t, document, "PUT", "/admin/documents/hotel/publication", "requests/admin-publication", editorCall[course.Lesson]{Name: "Publish", ID: "hotel", Revision: 3}, 200, "responses/admin-lesson")
	checkEditorRequest(t, document, "DELETE", "/admin/documents/hotel/publication?revision=3", "", editorCall[course.Lesson]{Name: "Withdraw", ID: "hotel", Revision: 3}, 200, "responses/admin-lesson")
	checkEditorRequest(t, document, "DELETE", "/admin/documents/hotel?revision=3", "", editorCall[course.Lesson]{Name: "Delete", ID: "hotel", Revision: 3}, 204, "")
}

func TestAdminExams(t *testing.T) {
	content := readContent[course.Exam](t, "requests/admin-exam")
	document := course.Document[course.Exam]{ID: "design-exam", Content: content, Published: true, Revision: 3}
	checkEditorRequest(t, document, "POST", "/admin/documents", "requests/admin-exam", editorCall[course.Exam]{Name: "Create", Content: content}, 201, "responses/admin-exam")
}

func TestAdminRequestsThatCannotBeRead(t *testing.T) {
	for name, tt := range map[string]struct {
		method, path, body string
	}{
		"no JSON":                  {"POST", "/admin/documents", "{"},
		"two values":               {"POST", "/admin/documents", `{"content":{}} {}`},
		"unknown field":            {"POST", "/admin/documents", `{"content":{},"published":true}`},
		"unknown field of content": {"POST", "/admin/documents", `{"content":{"published":true}}`},
		"no content":               {"POST", "/admin/documents", `{}`},
		"content that is null":     {"POST", "/admin/documents", `{"content":null}`},
		"change to null":           {"PUT", "/admin/documents/a", `{"revision":1,"content":null}`},
		"revision that is a text":  {"PUT", "/admin/documents/a", `{"revision":"1","content":{}}`},
		"delete without revision":  {"DELETE", "/admin/documents/a", ""},
		"withdraw a text":          {"DELETE", "/admin/documents/a/publication?revision=x", ""},
		"publish without a body":   {"PUT", "/admin/documents/a/publication", ""},
	} {
		t.Run(name, func(t *testing.T) {
			editor := &recordingEditor[course.Lesson]{}
			checkRefusal(t, send(t, adminMux(editor), tt.method, tt.path, []byte(tt.body)), 400, "BAD_REQUEST")
			if editor.calls != nil {
				t.Errorf("called %+v, want nothing", editor.calls)
			}
		})
	}
}

func TestBodyTooLarge(t *testing.T) {
	body := `{"content":{"text":"` + strings.Repeat("a", maxBodyBytes) + `"}}`
	checkRefusal(t, send(t, adminMux(&recordingEditor[course.Lesson]{}), "POST", "/admin/documents", []byte(body)), 413, "TOO_LARGE")
}

func TestAdminRefusals(t *testing.T) {
	for _, tt := range []struct {
		err    error
		status int
		code   string
	}{
		{course.ErrNotFound, 404, "NOT_FOUND"},
		{course.ErrRevisionChanged, 409, "REVISION_CHANGED"},
		{course.ErrActivityIDTaken, 409, "ACTIVITY_ID_TAKEN"},
		{course.ErrOtherExamPublished, 409, "OTHER_EXAM_PUBLISHED"},
		{course.ErrTopicInUse, 409, "TOPIC_IN_USE"},
		{course.ErrWasPublished, 409, "EXAM_WAS_PUBLISHED"},
		{errors.New("disk is full"), 500, "UNEXPECTED"},
	} {
		t.Run(tt.code, func(t *testing.T) {
			editor := &recordingEditor[course.Lesson]{err: tt.err}
			for _, request := range [][3]string{
				{"GET", "/admin/documents", ""}, {"GET", "/admin/documents/a", ""}, {"POST", "/admin/documents", `{"content":{}}`},
				{"PUT", "/admin/documents/a", `{"revision":1,"content":{}}`}, {"DELETE", "/admin/documents/a?revision=1", ""},
				{"PUT", "/admin/documents/a/publication", `{"revision":1}`}, {"DELETE", "/admin/documents/a/publication?revision=1", ""},
			} {
				response := send(t, adminMux(editor), request[0], request[1], []byte(request[2]))
				checkRefusal(t, response, tt.status, tt.code)
				if strings.Contains(response.Body.String(), "disk") {
					t.Errorf("%s %s tells what failed: %s", request[0], request[1], response.Body)
				}
			}
		})
	}
}

func TestIncompleteContentListsItsProblems(t *testing.T) {
	// Every code is in the sample, so that the client's names are checked.
	incomplete := &course.IncompleteError{}
	for _, code := range []course.ProblemCode{
		course.Missing, course.Repeated, course.Padded, course.Unknown, course.WrongMark, course.Unused,
		course.Locked, course.BadLink, course.TooSmall, course.TooFew, course.NoSolution, course.NothingToDo,
	} {
		incomplete.Problems = append(incomplete.Problems, course.Problem{Path: "activities[0].title", Code: code})
	}
	editor := &recordingEditor[course.Lesson]{err: incomplete}
	response := send(t, adminMux(editor), "PUT", "/admin/documents/a/publication", []byte(`{"revision":1}`))
	if response.Code != 422 {
		t.Errorf("status = %d, want 422", response.Code)
	}
	checkJSON(t, response.Body.Bytes(), readSample(t, "responses/refusal-incomplete"))
}
