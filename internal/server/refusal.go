package server

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// handlerFunc answers a request, or returns why it is refused before it wrote
// anything.
type handlerFunc func(w http.ResponseWriter, r *http.Request) error

// ServeHTTP answers the request with the refusal when there is one.
func (f handlerFunc) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if err := f(w, r); err != nil {
		writeRefusal(w, r, err)
	}
}

// refusals tells the status and the code of each error a client can act on. The
// first one that matches counts.
var refusals = []struct {
	err    error
	status int
	code   string
}{
	{errBadRequest, http.StatusBadRequest, "BAD_REQUEST"},
	{learner.ErrSignedOut, http.StatusUnauthorized, "SIGNED_OUT"},
	{learner.ErrCredentialsWrong, http.StatusUnauthorized, "CREDENTIALS_WRONG"},
	{errAdminOnly, http.StatusForbidden, "ADMIN_ONLY"},
	{errCrossSite, http.StatusForbidden, "CROSS_SITE"},
	{course.ErrNotFound, http.StatusNotFound, "NOT_FOUND"},
	{learner.ErrNotFound, http.StatusNotFound, "NOT_FOUND"},
	{learner.ErrEmailTaken, http.StatusConflict, "EMAIL_TAKEN"},
	{learner.ErrHintChanged, http.StatusConflict, "HINT_CHANGED"},
	{learner.ErrHintOutOfOrder, http.StatusConflict, "HINT_OUT_OF_ORDER"},
	{learner.ErrHintUnaffordable, http.StatusConflict, "HINT_UNAFFORDABLE"},
	{learner.ErrReviewClosed, http.StatusConflict, "REVIEW_CLOSED"},
	{learner.ErrSubmissionGone, http.StatusConflict, "SUBMISSION_GONE"},
	{learner.ErrExamChanged, http.StatusConflict, "EXAM_CHANGED"},
	{learner.ErrExamClosed, http.StatusConflict, "EXAM_CLOSED"},
	{learner.ErrAttemptIDTaken, http.StatusConflict, "ATTEMPT_ID_TAKEN"},
	{course.ErrRevisionChanged, http.StatusConflict, "REVISION_CHANGED"},
	{course.ErrActivityIDTaken, http.StatusConflict, "ACTIVITY_ID_TAKEN"},
	{course.ErrOtherExamPublished, http.StatusConflict, "OTHER_EXAM_PUBLISHED"},
	{course.ErrTopicInUse, http.StatusConflict, "TOPIC_IN_USE"},
	{course.ErrWasPublished, http.StatusConflict, "EXAM_WAS_PUBLISHED"},
	{learner.ErrResetLinkInvalid, http.StatusGone, "RESET_LINK_INVALID"},
	{learner.ErrNameInvalid, http.StatusUnprocessableEntity, "NAME_INVALID"},
	{learner.ErrEmailInvalid, http.StatusUnprocessableEntity, "EMAIL_INVALID"},
	{learner.ErrPasswordInvalid, http.StatusUnprocessableEntity, "PASSWORD_INVALID"},
	{learner.ErrTooManySignIns, http.StatusTooManyRequests, "TOO_MANY_SIGN_INS"},
	{learner.ErrTooManyAttempts, http.StatusTooManyRequests, "TOO_MANY_ATTEMPTS"},
}

type refusalJSON struct {
	Code string `json:"code"`
	// QuestionID names the question of an exam whose answer does not fit.
	QuestionID string        `json:"questionId,omitempty"`
	Problems   []problemJSON `json:"problems,omitempty"`
}

type problemJSON struct {
	Path string             `json:"path"`
	Code course.ProblemCode `json:"code"`
}

// writeRefusal answers with the code of err. The log, not the response, says
// what an unexpected error is.
func writeRefusal(w http.ResponseWriter, r *http.Request, err error) {
	status, refusal := explain(err)
	if status == http.StatusInternalServerError {
		level := slog.LevelError
		if r.Context().Err() != nil {
			// The client has gone. The person left the page, or the answer took too long.
			level = slog.LevelInfo
		}
		slog.Log(r.Context(), level, "request failed", "method", r.Method, "path", r.URL.Path, "error", err)
	}
	if err := writeJSON(w, status, map[string]refusalJSON{"error": refusal}); err != nil {
		slog.ErrorContext(r.Context(), "write refusal", "error", err)
	}
}

func explain(err error) (int, refusalJSON) {
	var tooLarge *http.MaxBytesError
	var unfit *course.UnfitQuestionError
	var incomplete *course.IncompleteError
	switch {
	case errors.As(err, &tooLarge):
		return http.StatusRequestEntityTooLarge, refusalJSON{Code: "TOO_LARGE"}
	case errors.As(err, &unfit):
		return http.StatusUnprocessableEntity, refusalJSON{
			Code:       "ANSWER_UNFIT",
			QuestionID: unfit.QuestionID,
		}
	case errors.Is(err, course.ErrUnfitAnswer):
		return http.StatusUnprocessableEntity, refusalJSON{Code: "ANSWER_UNFIT"}
	case errors.As(err, &incomplete):
		problems := convertAll(incomplete.Problems, func(p course.Problem) problemJSON { return problemJSON(p) })
		return http.StatusUnprocessableEntity, refusalJSON{
			Code:     "CONTENT_INCOMPLETE",
			Problems: problems,
		}
	}
	for _, refusal := range refusals {
		if errors.Is(err, refusal.err) {
			return refusal.status, refusalJSON{Code: refusal.code}
		}
	}
	return http.StatusInternalServerError, refusalJSON{Code: "UNEXPECTED"}
}
