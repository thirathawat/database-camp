package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"time"

	"github.com/thirathawat/database-camp/internal/learner"
	"github.com/thirathawat/database-camp/internal/mongodb"
	"github.com/thirathawat/database-camp/internal/server"
)

const shutdownTimeout = 5 * time.Second

// serve answers requests until ctx is done.
func serve(ctx context.Context, config config, database *mongodb.Database, output io.Writer) error {
	listener, err := (&net.ListenConfig{}).Listen(ctx, "tcp", ":"+config.port)
	if err != nil {
		return err
	}
	httpServer := &http.Server{
		Handler:           newHandler(config, database),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       30 * time.Second,
		// Counts from the headers, so it covers the body, the work and a slow
		// download.
		WriteTimeout:   2 * time.Minute,
		IdleTimeout:    time.Minute,
		MaxHeaderBytes: 16 << 10,
	}
	if _, err := fmt.Fprintf(output, "Database Camp is ready at http://localhost:%d\n", listener.Addr().(*net.TCPAddr).Port); err != nil {
		return errors.Join(err, listener.Close())
	}
	failed := make(chan error, 1)
	go func() { failed <- httpServer.Serve(listener) }()

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	shutdown, cancel := context.WithTimeout(context.WithoutCancel(ctx), shutdownTimeout)
	defer cancel()
	return httpServer.Shutdown(shutdown)
}

// newHandler connects the rules to their storage and the server to the rules.
func newHandler(config config, database *mongodb.Database) http.Handler {
	library, lessons := database.Library(), database.Lessons()
	learners, attempts := database.Learners(), database.Attempts()
	return server.New(server.Config{
		Accounts:     newAccounts(database),
		Study:        learner.NewStudy(library.Topics, lessons, library.Exams, attempts, learners, database.Submissions()),
		Exams:        learner.NewExams(library.Topics, lessons, library.Exams, attempts, now),
		Standing:     learner.NewStanding(learners, attempts, library.Topics, lessons, library.Exams),
		TopicEditor:  library.TopicEditor(),
		LessonEditor: library.LessonEditor(),
		ExamEditor:   library.ExamEditor(),
		CheckHealth:  database.Ping,
		WebDir:       config.webDir,
		AllowsHTTP:   config.allowsHTTP,
	})
}

// now returns the time as MongoDB keeps it, so that a result does not change when
// it is read again.
func now() time.Time {
	return time.Now().UTC().Truncate(time.Millisecond)
}
