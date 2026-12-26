// Package server answers the JSON API and delivers the built web client. It owns
// routes, cookies, request limits, status codes and the JSON that learners
// receive.
package server

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// errCrossSite tells that another site sent a request that changes something.
var errCrossSite = errors.New("request comes from another site")

// Config is what a server works with.
type Config struct {
	Accounts     accounts
	Study        study
	Exams        exams
	Standing     standing
	TopicEditor  editor[course.Topic]
	LessonEditor editor[course.Lesson]
	ExamEditor   editor[course.Exam]
	// CheckHealth returns an error while the server cannot do its work.
	CheckHealth func(ctx context.Context) error
	// WebDir is the folder of the built client.
	WebDir string
	// AllowsHTTP lets browsers send the session without HTTPS, as on a
	// developer's machine.
	AllowsHTTP bool
}

// New returns the handler of every request to the site.
func New(config Config) http.Handler {
	mux := http.NewServeMux()
	mux.Handle("/", webHandler(config.WebDir))
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		if err := config.CheckHealth(r.Context()); err != nil {
			slog.ErrorContext(r.Context(), "not healthy", "error", err)
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})

	unknown := handlerFunc(func(http.ResponseWriter, *http.Request) error { return course.ErrNotFound })
	mux.Handle("/api", unknown)
	mux.Handle("/api/", unknown)
	sessions := sessions{
		accounts:   config.Accounts,
		allowsHTTP: config.AllowsHTTP,
	}
	sessions.addRoutes(mux)
	addStudyRoutes(mux, sessions, config.Study)
	addExamRoutes(mux, sessions, config.Exams)
	addStandingRoutes(mux, sessions, config.Standing)

	handleAdmin := func(pattern string, handler http.Handler) { mux.Handle(pattern, sessions.requireAdmin(handler)) }
	addEditorRoutes(handleAdmin, "/api/admin/topics", config.TopicEditor)
	addEditorRoutes(handleAdmin, "/api/admin/lessons", config.LessonEditor)
	addPublicationRoutes(handleAdmin, "/api/admin/lessons", config.LessonEditor)
	addEditorRoutes(handleAdmin, "/api/admin/exams", config.ExamEditor)
	addPublicationRoutes(handleAdmin, "/api/admin/exams", config.ExamEditor)

	protection := http.NewCrossOriginProtection()
	protection.SetDenyHandler(handlerFunc(func(http.ResponseWriter, *http.Request) error { return errCrossSite }))
	return protection.Handler(mux)
}

// learnerFunc answers a request of a signed-in learner, or returns why it is
// refused.
type learnerFunc func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error
