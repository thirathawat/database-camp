package server

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/coursejson"
)

// editor does the work of admins on one type of content, as course.Editor does.
type editor[T any] interface {
	List(ctx context.Context) ([]course.Document[T], error)
	Find(ctx context.Context, id string) (course.Document[T], error)
	Create(ctx context.Context, content T) (course.Document[T], error)
	Save(ctx context.Context, id string, revision int, content T) (course.Document[T], error)
	Publish(ctx context.Context, id string, revision int) (course.Document[T], error)
	Withdraw(ctx context.Context, id string, revision int) (course.Document[T], error)
	Delete(ctx context.Context, id string, revision int) error
}

// contentRequest is the body that creates a document.
type contentRequest struct {
	Content json.RawMessage `json:"content"`
}

// changeRequest is the body that replaces the content of a document.
type changeRequest struct {
	Revision int             `json:"revision"`
	Content  json.RawMessage `json:"content"`
}

// publicationRequest is the body that publishes a document.
type publicationRequest struct {
	Revision int `json:"revision"`
}

// documentJSON is what an admin receives of a document.
type documentJSON struct {
	ID          string          `json:"id"`
	Revision    int             `json:"revision"`
	IsPublished bool            `json:"isPublished"`
	Content     json.RawMessage `json:"content"`
}

func newDocumentJSON[T coursejson.Content](document course.Document[T]) (documentJSON, error) {
	content, err := coursejson.Marshal(document.Content)
	if err != nil {
		return documentJSON{}, err
	}
	return documentJSON{
		ID:          document.ID,
		Revision:    document.Revision,
		IsPublished: document.Published,
		Content:     content,
	}, nil
}

// addEditorRoutes adds the routes that list, read, create, replace and delete
// the documents at path.
func addEditorRoutes[T coursejson.Content](handle func(pattern string, handler http.Handler), path string, editor editor[T]) {
	handle("GET "+path, handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		documents, err := editor.List(r.Context())
		if err != nil {
			return err
		}
		body := struct {
			Documents []documentJSON `json:"documents"`
		}{make([]documentJSON, len(documents))}
		for i, document := range documents {
			if body.Documents[i], err = newDocumentJSON(document); err != nil {
				return err
			}
		}
		return writeJSON(w, http.StatusOK, body)
	}))
	handle("GET "+path+"/{id}", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		document, err := editor.Find(r.Context(), r.PathValue("id"))
		return writeDocument(w, http.StatusOK, document, err)
	}))
	handle("POST "+path, handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[contentRequest](w, r)
		if err != nil {
			return err
		}
		content, err := readRequestedContent[T](body.Content)
		if err != nil {
			return err
		}
		document, err := editor.Create(r.Context(), content)
		return writeDocument(w, http.StatusCreated, document, err)
	}))
	handle("PUT "+path+"/{id}", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[changeRequest](w, r)
		if err != nil {
			return err
		}
		content, err := readRequestedContent[T](body.Content)
		if err != nil {
			return err
		}
		document, err := editor.Save(r.Context(), r.PathValue("id"), body.Revision, content)
		return writeDocument(w, http.StatusOK, document, err)
	}))
	handle("DELETE "+path+"/{id}", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		revision, err := readRevision(r)
		if err != nil {
			return err
		}
		if err := editor.Delete(r.Context(), r.PathValue("id"), revision); err != nil {
			return err
		}
		w.WriteHeader(http.StatusNoContent)
		return nil
	}))
}

// addPublicationRoutes adds the routes that publish and withdraw the documents
// at path.
func addPublicationRoutes[T coursejson.Content](handle func(pattern string, handler http.Handler), path string, editor editor[T]) {
	handle("PUT "+path+"/{id}/publication", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[publicationRequest](w, r)
		if err != nil {
			return err
		}
		document, err := editor.Publish(r.Context(), r.PathValue("id"), body.Revision)
		return writeDocument(w, http.StatusOK, document, err)
	}))
	handle("DELETE "+path+"/{id}/publication", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		revision, err := readRevision(r)
		if err != nil {
			return err
		}
		document, err := editor.Withdraw(r.Context(), r.PathValue("id"), revision)
		return writeDocument(w, http.StatusOK, document, err)
	}))
}

// writeDocument writes the document that an editor returned, or returns its
// error.
func writeDocument[T coursejson.Content](w http.ResponseWriter, status int, document course.Document[T], err error) error {
	if err != nil {
		return err
	}
	body, err := newDocumentJSON(document)
	if err != nil {
		return err
	}
	return writeJSON(w, status, body)
}

func readRequestedContent[T coursejson.Content](data json.RawMessage) (T, error) {
	content, err := coursejson.Unmarshal[T](data)
	if err != nil {
		return content, fmt.Errorf("%w: %w", errBadRequest, err)
	}
	return content, nil
}

func readRevision(r *http.Request) (int, error) {
	revision, err := strconv.Atoi(r.URL.Query().Get("revision"))
	if err != nil {
		return 0, fmt.Errorf("%w: revision: %w", errBadRequest, err)
	}
	return revision, nil
}
