package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// exams is what a learner does with exams, as learner.Exams does.
type exams interface {
	ReadOverview(ctx context.Context, viewer learner.Learner) (learner.ExamOverview, error)
	ReadExam(ctx context.Context, viewer learner.Learner, examID string) (learner.OpenExam, error)
	Submit(ctx context.Context, viewer learner.Learner, answers learner.ExamAnswers) (learner.AttemptResult, error)
	ReadAttempt(ctx context.Context, viewer learner.Learner, attemptID string) (learner.AttemptResult, error)
}

type examOverviewJSON struct {
	Exams    []examStatusJSON     `json:"exams"`
	Attempts []attemptSummaryJSON `json:"attempts"`
}

type examStatusJSON struct {
	ID            string          `json:"id"`
	Kind          course.ExamKind `json:"kind"`
	TopicID       string          `json:"topicId,omitempty"`
	Title         string          `json:"title"`
	BadgeName     string          `json:"badgeName,omitempty"`
	QuestionCount int             `json:"questionCount"`
	IsOpen        bool            `json:"isOpen"`
	IsPassed      bool            `json:"isPassed"`
}

type attemptSummaryJSON struct {
	ID            string          `json:"id"`
	ExamID        string          `json:"examId"`
	Kind          course.ExamKind `json:"kind"`
	Title         string          `json:"title"`
	SubmittedAt   time.Time       `json:"submittedAt"`
	CorrectCount  int             `json:"correctCount"`
	QuestionCount int             `json:"questionCount"`
	// IsPassed is left out for a placement test.
	IsPassed *bool `json:"isPassed,omitempty"`
}

type attemptJSON struct {
	attemptSummaryJSON

	TopicID           string               `json:"topicId,omitempty"`
	BadgeName         string               `json:"badgeName,omitempty"`
	Questions         []questionResultJSON `json:"questions"`
	RecommendedTopics []topicRefJSON       `json:"recommendedTopics"`
}

type questionResultJSON struct {
	ID        string `json:"id"`
	Story     string `json:"story"`
	Prompt    string `json:"prompt"`
	IsCorrect bool   `json:"isCorrect"`
}

type topicRefJSON struct {
	ID    string `json:"id"`
	Title string `json:"title"`
}

func newAttemptJSON(attempt learner.AttemptResult) attemptJSON {
	return attemptJSON{
		attemptSummaryJSON: attemptSummaryJSON(attempt.AttemptSummary),
		TopicID:            attempt.TopicID,
		BadgeName:          attempt.BadgeName,
		Questions:          convertAll(attempt.Questions, func(q course.QuestionResult) questionResultJSON { return questionResultJSON(q) }),
		RecommendedTopics:  convertAll(attempt.RecommendedTopics, func(t learner.TopicRef) topicRefJSON { return topicRefJSON(t) }),
	}
}

type examJSON struct {
	ID          string          `json:"id"`
	Kind        course.ExamKind `json:"kind"`
	Title       string          `json:"title"`
	Instruction string          `json:"instruction"`
	BadgeName   string          `json:"badgeName,omitempty"`
	Revision    int             `json:"revision"`
	Questions   []questionJSON  `json:"questions"`
}

type questionJSON struct {
	ID       string       `json:"id"`
	Story    string       `json:"story"`
	Prompt   string       `json:"prompt"`
	Exercise exerciseJSON `json:"exercise"`
}

func newExamJSON(exam learner.OpenExam) examJSON {
	return examJSON{
		ID:          exam.ID,
		Kind:        exam.Kind,
		Title:       exam.Title,
		Instruction: exam.Instruction,
		BadgeName:   exam.BadgeName,
		Revision:    exam.Revision,
		Questions: convertAll(exam.Questions, func(q learner.OpenQuestion) questionJSON {
			return questionJSON{
				ID:       q.ID,
				Story:    q.Story,
				Prompt:   q.Prompt,
				Exercise: newExerciseJSON(q.Exercise),
			}
		}),
	}
}

type submitAttemptRequest struct {
	Revision int `json:"revision"`
	Answers  []struct {
		QuestionID string          `json:"questionId"`
		Answer     json.RawMessage `json:"answer"`
	} `json:"answers"`
}

// answers returns the answers by question ID. It returns a
// *course.UnfitQuestionError for a question that is answered twice or has an
// answer with a part twice.
func (b submitAttemptRequest) answers() (map[string]course.Answer, error) {
	answers := map[string]course.Answer{}
	for _, question := range b.Answers {
		if _, isRepeated := answers[question.QuestionID]; isRepeated {
			return nil, &course.UnfitQuestionError{QuestionID: question.QuestionID}
		}
		var submitted submittedAnswer
		if err := submitted.UnmarshalJSON(question.Answer); errors.Is(err, course.ErrUnfitAnswer) {
			return nil, &course.UnfitQuestionError{QuestionID: question.QuestionID}
		} else if err != nil {
			return nil, fmt.Errorf("%w: answer to %s: %w", errBadRequest, question.QuestionID, err)
		}
		answers[question.QuestionID] = submitted.Answer
	}
	return answers, nil
}

// addExamRoutes adds the routes of exams and attempts.
func addExamRoutes(mux *http.ServeMux, sessions sessions, exams exams) {
	mux.Handle("GET /api/exams", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		overview, err := exams.ReadOverview(r.Context(), viewer)
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, examOverviewJSON{
			Exams:    convertAll(overview.Exams, func(e learner.ExamStatus) examStatusJSON { return examStatusJSON(e) }),
			Attempts: convertAll(overview.Attempts, func(a learner.AttemptSummary) attemptSummaryJSON { return attemptSummaryJSON(a) }),
		})
	}))
	mux.Handle("GET /api/exams/{id}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		exam, err := exams.ReadExam(r.Context(), viewer, r.PathValue("id"))
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, newExamJSON(exam))
	}))
	mux.Handle("PUT /api/exams/{id}/attempts/{attemptId}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		body, err := readBody[submitAttemptRequest](w, r)
		if err != nil {
			return err
		}
		answers, err := body.answers()
		if err != nil {
			return err
		}
		attempt, err := exams.Submit(r.Context(), viewer, learner.ExamAnswers{
			AttemptID: r.PathValue("attemptId"),
			ExamID:    r.PathValue("id"),
			Revision:  body.Revision,
			Answers:   answers,
		})
		return writeAttempt(w, attempt, err)
	}))
	mux.Handle("GET /api/attempts/{id}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		attempt, err := exams.ReadAttempt(r.Context(), viewer, r.PathValue("id"))
		return writeAttempt(w, attempt, err)
	}))
}

// writeAttempt answers with attempt, or returns err.
func writeAttempt(w http.ResponseWriter, attempt learner.AttemptResult, err error) error {
	if err != nil {
		return err
	}
	return writeJSON(w, http.StatusOK, newAttemptJSON(attempt))
}
