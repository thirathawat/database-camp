package server

import (
	"context"
	"fmt"
	"net/http"

	"github.com/thirathawat/database-camp/internal/learner"
)

// study is what a learner does with the lessons, as learner.Study does.
type study interface {
	ReadCoursePage(ctx context.Context, viewer learner.Learner) (learner.CoursePage, error)
	ReadLesson(ctx context.Context, viewer learner.Learner, lessonID string) (learner.LessonPage, error)
	RememberLesson(ctx context.Context, viewer learner.Learner, lessonID string) error
	Answer(ctx context.Context, viewer learner.Learner, answer learner.ActivityAnswer) (learner.AnswerResult, error)
	OpenHint(ctx context.Context, viewer learner.Learner, request learner.HintRequest) (learner.RevealedHint, error)
	PickDiagramToReview(ctx context.Context, viewer learner.Learner, activityID string) (learner.DiagramForReview, error)
}

type courseJSON struct {
	Topics   []courseTopicJSON `json:"topics"`
	NextStep nextStepJSON      `json:"nextStep"`
}

type nextStepJSON struct {
	Kind  learner.StepKind `json:"kind"`
	ID    string           `json:"id,omitempty"`
	Title string           `json:"title,omitempty"`
}

type courseTopicJSON struct {
	ID            string               `json:"id"`
	Title         string               `json:"title"`
	Summary       string               `json:"summary"`
	IsRecommended bool                 `json:"isRecommended"`
	Lessons       []lessonSummaryJSON  `json:"lessons"`
	Exam          *topicExamStatusJSON `json:"exam,omitempty"`
}

type lessonSummaryJSON struct {
	ID             string `json:"id"`
	Title          string `json:"title"`
	ActivityCount  int    `json:"activityCount"`
	CompletedCount int    `json:"completedCount"`
	HasVideo       bool   `json:"hasVideo"`
}

type topicExamStatusJSON struct {
	ID       string `json:"id"`
	IsPassed bool   `json:"isPassed"`
}

func newCourseJSON(page learner.CoursePage) courseJSON {
	return courseJSON{
		Topics: convertAll(page.Topics, func(topic learner.CourseTopic) courseTopicJSON {
			return courseTopicJSON{
				ID:            topic.ID,
				Title:         topic.Title,
				Summary:       topic.Summary,
				IsRecommended: topic.IsRecommended,
				Lessons:       convertAll(topic.Lessons, func(l learner.LessonSummary) lessonSummaryJSON { return lessonSummaryJSON(l) }),
				Exam:          (*topicExamStatusJSON)(topic.Exam),
			}
		}),
		NextStep: nextStepJSON(page.NextStep),
	}
}

type lessonJSON struct {
	ID         string         `json:"id"`
	TopicID    string         `json:"topicId"`
	TopicTitle string         `json:"topicTitle"`
	Title      string         `json:"title"`
	Text       string         `json:"text"`
	VideoURL   string         `json:"videoUrl,omitempty"`
	Activities []activityJSON `json:"activities"`
}

type activityJSON struct {
	ID          string       `json:"id"`
	Title       string       `json:"title"`
	Story       string       `json:"story"`
	Prompt      string       `json:"prompt"`
	Points      int          `json:"points"`
	IsCompleted bool         `json:"isCompleted"`
	Exercise    exerciseJSON `json:"exercise"`
	Hints       []hintJSON   `json:"hints"`
}

type hintJSON struct {
	ID   string `json:"id"`
	Cost int    `json:"cost"`
	// Text is left out while the hint is closed.
	Text string `json:"text,omitempty"`
}

func newLessonJSON(page learner.LessonPage) lessonJSON {
	return lessonJSON{
		ID:         page.ID,
		TopicID:    page.TopicID,
		TopicTitle: page.TopicTitle,
		Title:      page.Title,
		Text:       page.Text,
		VideoURL:   page.VideoURL,
		Activities: convertAll(page.Activities, func(activity learner.LessonActivity) activityJSON {
			return activityJSON{
				ID:          activity.ID,
				Title:       activity.Title,
				Story:       activity.Story,
				Prompt:      activity.Prompt,
				Points:      activity.Points,
				IsCompleted: activity.IsCompleted,
				Exercise:    newExerciseJSON(activity.Exercise),
				Hints:       convertAll(activity.Hints, func(h learner.LessonHint) hintJSON { return hintJSON(h) }),
			}
		}),
	}
}

type rememberLessonRequest struct {
	LessonID string `json:"lessonId"`
}

type answerRequest struct {
	Answer submittedAnswer `json:"answer"`
}

type answerResultJSON struct {
	IsCorrect    bool `json:"isCorrect"`
	PointsEarned int  `json:"pointsEarned"`
	Points       int  `json:"points"`
}

type openHintRequest struct {
	Cost int `json:"cost"`
}

type revealedHintJSON struct {
	Text   string `json:"text"`
	Points int    `json:"points"`
}

type submissionJSON struct {
	ID      string      `json:"id"`
	Diagram diagramJSON `json:"diagram"`
}

// addStudyRoutes adds the routes of the course, its lessons and their
// activities.
func addStudyRoutes(mux *http.ServeMux, sessions sessions, study study) {
	mux.Handle("GET /api/course", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		page, err := study.ReadCoursePage(r.Context(), viewer)
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, newCourseJSON(page))
	}))
	mux.Handle("GET /api/lessons/{id}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		page, err := study.ReadLesson(r.Context(), viewer, r.PathValue("id"))
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, newLessonJSON(page))
	}))
	mux.Handle("PUT /api/me/lesson", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		body, err := readBody[rememberLessonRequest](w, r)
		if err != nil {
			return err
		}
		if err := study.RememberLesson(r.Context(), viewer, body.LessonID); err != nil {
			return err
		}
		w.WriteHeader(http.StatusNoContent)
		return nil
	}))
	mux.Handle("POST /api/activities/{id}/answers", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		body, err := readBody[answerRequest](w, r)
		if err != nil {
			return err
		}
		if body.Answer.Answer == nil {
			return fmt.Errorf("%w: no answer", errBadRequest)
		}
		result, err := study.Answer(r.Context(), viewer, learner.ActivityAnswer{
			ActivityID: r.PathValue("id"),
			Answer:     body.Answer.Answer,
			ReviewedID: body.Answer.SubmissionID,
		})
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, answerResultJSON(result))
	}))
	mux.Handle("PUT /api/activities/{id}/hints/{hintId}", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		body, err := readBody[openHintRequest](w, r)
		if err != nil {
			return err
		}
		hint, err := study.OpenHint(r.Context(), viewer, learner.HintRequest{
			ActivityID: r.PathValue("id"),
			HintID:     r.PathValue("hintId"),
			Cost:       body.Cost,
		})
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, revealedHintJSON(hint))
	}))
	mux.Handle("GET /api/activities/{id}/submission", sessions.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		picked, err := study.PickDiagramToReview(r.Context(), viewer, r.PathValue("id"))
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, submissionJSON{
			ID:      picked.ID,
			Diagram: diagramJSON(picked.Diagram),
		})
	}))
}
