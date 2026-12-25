package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"

	"github.com/thirathawat/database-camp/internal/course"
)

func TestRefusalCodesMatchTheSample(t *testing.T) {
	var sample struct{ Learner, Admin []string }
	if err := json.Unmarshal(readSample(t, "refusal-codes"), &sample); err != nil {
		t.Fatal(err)
	}
	var codes []string
	for _, refusal := range refusals {
		codes = append(codes, refusal.code)
	}
	for _, err := range []error{&http.MaxBytesError{}, course.ErrUnfitAnswer, &course.IncompleteError{}, errors.New("database is down")} {
		_, refusal := explain(err)
		codes = append(codes, refusal.Code)
	}
	slices.Sort(codes)
	codes = slices.Compact(codes)
	want := slices.Sorted(slices.Values(slices.Concat(sample.Learner, sample.Admin)))
	if !slices.Equal(codes, want) {
		t.Errorf("codes = %v, want %v", codes, want)
	}
}

func TestUnexpectedFailureIsLogged(t *testing.T) {
	cancelled, cancel := context.WithCancel(t.Context())
	cancel()
	for name, tt := range map[string]struct {
		ctx  context.Context
		want string
	}{
		"while the client waits":    {t.Context(), "level=ERROR"},
		"after the client has gone": {cancelled, "level=INFO"},
	} {
		t.Run(name, func(t *testing.T) {
			var log bytes.Buffer
			previous := slog.Default()
			slog.SetDefault(slog.New(slog.NewTextHandler(&log, nil)))
			t.Cleanup(func() { slog.SetDefault(previous) })
			fail := handlerFunc(func(http.ResponseWriter, *http.Request) error { return errors.New("database is down") })

			response := httptest.NewRecorder()
			fail.ServeHTTP(response, httptest.NewRequestWithContext(tt.ctx, http.MethodGet, "/api/course", nil))

			checkRefusal(t, response, http.StatusInternalServerError, "UNEXPECTED")
			if got := log.String(); !strings.Contains(got, tt.want) || !strings.Contains(got, "database is down") {
				t.Errorf("log = %q, want one line of %s that names the error", got, tt.want)
			}
		})
	}
}
