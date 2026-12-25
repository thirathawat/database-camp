// Package coursejson is the JSON form of authored content, which the admin API,
// the database and the seed files share. Every field is always written and a
// list is never null.
package coursejson

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"

	"github.com/thirathawat/database-camp/internal/course"
)

// Content is what has a JSON form. A diagram has one on its own too, for what a
// learner is shown and submits.
type Content interface {
	course.Topic | course.Lesson | course.Exam | course.Diagram
}

type topicJSON struct {
	Title    string `json:"title"`
	Summary  string `json:"summary"`
	Position int    `json:"position"`
}

// Marshal returns content in its JSON form. It fails for an exercise of a type
// that has no form.
func Marshal[T Content](content T) ([]byte, error) {
	var form any
	switch content := any(content).(type) {
	case course.Topic:
		form = topicJSON(content)
	case course.Lesson:
		form = newLessonJSON(content)
	case course.Exam:
		form = newExamJSON(content)
	case course.Diagram:
		form = newDiagramJSON(content)
	}
	return json.Marshal(form)
}

// Unmarshal reads content from its JSON form, in which a field can be left out.
// It refuses null, unknown fields, an unknown exercise kind, a peer review in an
// exam and more than one JSON value. It does not check that the content is complete.
func Unmarshal[T Content](data []byte) (T, error) {
	var content T
	if string(bytes.TrimSpace(data)) == "null" {
		return content, fmt.Errorf("decode %T: null is no content", content)
	}
	var err error
	switch target := any(&content).(type) {
	case *course.Topic:
		var form topicJSON
		err = decodeStrict(data, &form)
		*target = course.Topic(form)
	case *course.Lesson:
		var form lessonJSON
		err = decodeStrict(data, &form)
		*target = form.lesson()
	case *course.Exam:
		var form examJSON
		if err = decodeStrict(data, &form); err == nil {
			*target, err = form.exam()
		}
	case *course.Diagram:
		var form diagramJSON
		err = decodeStrict(data, &form)
		*target = form.diagram()
	}
	if err != nil {
		var none T
		return none, fmt.Errorf("decode %T: %w", none, err)
	}
	return content, nil
}

// decodeStrict reads data, which has to be one JSON value without fields that
// target lacks, into target.
func decodeStrict(data []byte, target any) error {
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return errors.New("more than one JSON value")
	}
	return nil
}

// convertAll returns the converted items. The result is never nil, so that an
// empty list is not written as null.
func convertAll[F, T any](items []F, convert func(F) T) []T {
	converted := make([]T, len(items))
	for i, item := range items {
		converted[i] = convert(item)
	}
	return converted
}

// copyTexts returns a copy of texts that, like the result of convertAll, is
// never nil.
func copyTexts(texts []string) []string {
	return append([]string{}, texts...)
}
