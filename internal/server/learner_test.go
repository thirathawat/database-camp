package server

import (
	"context"
	"net/http"
	"reflect"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

// recorder keeps the last request that reached a stub and holds the error it
// answers with.
type recorder struct {
	request any
	err     error
}

func (r *recorder) record(request any) error {
	r.request = request
	return r.err
}

type stubStudy struct {
	recorder

	page   learner.CoursePage
	lesson learner.LessonPage
	answer learner.AnswerResult
}

func (s *stubStudy) ReadCoursePage(_ context.Context, viewer learner.Learner) (learner.CoursePage, error) {
	return s.page, s.record(viewer.ID)
}

func (s *stubStudy) ReadLesson(_ context.Context, _ learner.Learner, id string) (learner.LessonPage, error) {
	return s.lesson, s.record(id)
}

func (s *stubStudy) RememberLesson(_ context.Context, _ learner.Learner, id string) error {
	return s.record(id)
}

func (s *stubStudy) Answer(_ context.Context, _ learner.Learner, answer learner.ActivityAnswer) (learner.AnswerResult, error) {
	return s.answer, s.record(answer)
}

func (s *stubStudy) OpenHint(_ context.Context, _ learner.Learner, request learner.HintRequest) (learner.RevealedHint, error) {
	return learner.RevealedHint{Text: "A guest has a name.", Points: 10}, s.record(request)
}

func (s *stubStudy) PickDiagramToReview(_ context.Context, _ learner.Learner, id string) (learner.DiagramForReview, error) {
	return learner.DiagramForReview{
		ID: "submission-1",
		Diagram: course.Diagram{
			Tables: []course.Table{
				{Name: "guest", Columns: []course.Column{{Name: "guest_id"}, {Name: "first_name"}}},
				{Name: "stay", Columns: []course.Column{{Name: "stay_id", IsPrimaryKey: true}, {Name: "guest_id", IsForeignKey: true}}},
				{Name: "room", Columns: []course.Column{{Name: "room_id", IsPrimaryKey: true}}},
			},
			Relationships: []course.Relationship{
				{From: "guest", To: "stay", Cardinality: course.OneToMany},
				{From: "guest", To: "room", Cardinality: course.ManyToMany},
				{From: "stay", To: "room", Cardinality: course.OneToOne},
			},
		},
	}, s.record(id)
}

type stubExams struct {
	recorder

	attempt learner.AttemptResult
}

func (s *stubExams) ReadOverview(_ context.Context, viewer learner.Learner) (learner.ExamOverview, error) {
	return learner.ExamOverview{
		Exams: []learner.ExamStatus{
			{ID: "placement", Kind: course.PlacementTest, Title: "Where to begin", QuestionCount: 1},
			{ID: "design-exam", Kind: course.TopicExam, TopicID: "design", Title: "Design exam", BadgeName: "Designer", QuestionCount: 2, IsOpen: true, IsPassed: true},
			{ID: "keys-exam", Kind: course.TopicExam, TopicID: "keys", Title: "Keys exam", BadgeName: "Key keeper", QuestionCount: 3, IsOpen: true},
			{ID: "final", Kind: course.FinalExam, Title: "Final exam", BadgeName: "Graduate", QuestionCount: 10},
		},
		Attempts: []learner.AttemptSummary{topicAttempt().AttemptSummary, placementAttempt().AttemptSummary},
	}, s.record(viewer.ID)
}

func (s *stubExams) ReadExam(_ context.Context, _ learner.Learner, id string) (learner.OpenExam, error) {
	exercises := sampleExercises()
	return learner.OpenExam{
		ID:          "design-exam",
		Kind:        course.TopicExam,
		Title:       "Design exam",
		Instruction: "Answer *every* question.",
		BadgeName:   "Designer",
		Revision:    3,
		Questions: []learner.OpenQuestion{
			{ID: "entity", Prompt: "Which one is an entity?", Exercise: exercises[0].View()},
			{ID: "terms", Story: "A hotel.", Prompt: "Pair the words.", Exercise: exercises[1].View()},
		},
	}, s.record(id)
}

func (s *stubExams) Submit(_ context.Context, _ learner.Learner, answers learner.ExamAnswers) (learner.AttemptResult, error) {
	return s.attempt, s.record(answers)
}

func (s *stubExams) ReadAttempt(_ context.Context, _ learner.Learner, id string) (learner.AttemptResult, error) {
	return s.attempt, s.record(id)
}

func topicAttempt() learner.AttemptResult {
	isPassed := true
	return learner.AttemptResult{
		AttemptSummary: learner.AttemptSummary{
			ID:            "attempt-1",
			ExamID:        "design-exam",
			Kind:          course.TopicExam,
			Title:         "Design exam",
			SubmittedAt:   time.Date(2026, 12, 26, 3, 0, 0, 0, time.UTC),
			CorrectCount:  1,
			QuestionCount: 2,
			IsPassed:      &isPassed,
		},
		TopicID:   "design",
		BadgeName: "Designer",
		Questions: []course.QuestionResult{
			{ID: "entity", Prompt: "Which one is an entity?", IsCorrect: true}, {ID: "terms", Story: "A hotel.", Prompt: "Pair the words."},
		},
	}
}

func placementAttempt() learner.AttemptResult {
	return learner.AttemptResult{
		AttemptSummary: learner.AttemptSummary{
			ID:            "attempt-2",
			ExamID:        "placement",
			Kind:          course.PlacementTest,
			Title:         "Where to begin",
			SubmittedAt:   time.Date(2026, 12, 25, 3, 0, 0, 0, time.UTC),
			QuestionCount: 1,
		},
		Questions:         []course.QuestionResult{{ID: "q1", Prompt: "What is a table?"}},
		RecommendedTopics: []learner.TopicRef{{ID: "design", Title: "Design"}},
	}
}

type stubStanding struct {
	recorder

	profile     learner.Profile
	leaderboard learner.Leaderboard
}

func (s *stubStanding) ReadProfile(_ context.Context, id string) (learner.Profile, error) {
	return s.profile, s.record(id)
}

func (s *stubStanding) ReadLeaderboard(_ context.Context, viewer learner.Learner) (learner.Leaderboard, error) {
	return s.leaderboard, s.record(viewer.ID)
}

// checkSample sends a request of mint and compares the answer with a sample, or
// with an empty one.
func checkSample(t *testing.T, server http.Handler, method, path, request string, status int, response string) {
	t.Helper()
	var body []byte
	if request != "" {
		body = readSample(t, request)
	}
	got := sendAs(t, "mint", server, method, path, body)
	if got.Code != status {
		t.Fatalf("%s %s answered %d %s, want %d", method, path, got.Code, got.Body, status)
	}
	if response != "" {
		if got := got.Header().Get("Cache-Control"); got != "no-store" {
			t.Errorf("%s %s answered with Cache-Control %q, want no-store", method, path, got)
		}
		checkJSON(t, got.Body.Bytes(), readSample(t, response))
	} else if got.Body.Len() > 0 {
		t.Errorf("%s %s answered %q, want no body", method, path, got.Body)
	}
}

func checkRequest(t *testing.T, got recorder, want any) {
	t.Helper()
	if !reflect.DeepEqual(got.request, want) {
		t.Errorf("request = %+v, want %+v", got.request, want)
	}
}

func TestCourse(t *testing.T) {
	hotel := learner.LessonSummary{ID: "hotel", Title: "Designing a hotel", ActivityCount: 7, CompletedCount: 2, HasVideo: true}
	fresh := hotel
	fresh.CompletedCount = 0
	for sample, page := range map[string]learner.CoursePage{
		"responses/course": {
			Topics: []learner.CourseTopic{
				{
					ID:            "design",
					Title:         "Design",
					Summary:       "From needs to tables",
					IsRecommended: true,
					Lessons:       []learner.LessonSummary{hotel, {ID: "school", Title: "Designing a school", ActivityCount: 1}},
					Exam:          &learner.TopicExamStatus{ID: "design-exam"},
				},
				{ID: "keys", Title: "Keys"},
			},
			NextStep: learner.NextStep{Kind: learner.LessonStep, ID: "hotel", Title: "Designing a hotel"},
		},
		"responses/course-new": {
			Topics: []learner.CourseTopic{{
				ID:      "design",
				Title:   "Design",
				Summary: "From needs to tables",
				Lessons: []learner.LessonSummary{fresh},
				Exam:    &learner.TopicExamStatus{ID: "design-exam"},
			}},
			NextStep: learner.NextStep{Kind: learner.PlacementStep, ID: "placement", Title: "Where to begin"},
		},
		"responses/course-exam":     {NextStep: learner.NextStep{Kind: learner.ExamStep, ID: "design-exam", Title: "Design exam"}},
		"responses/course-finished": {NextStep: learner.NextStep{Kind: learner.ProfileStep}},
	} {
		t.Run(sample, func(t *testing.T) {
			study := &stubStudy{page: page}
			checkSample(t, New(Config{Accounts: newStubAccounts(), Study: study}), "GET", "/api/course", "", 200, sample)
			checkRequest(t, study.recorder, "learner-1")
		})
	}
}

func sampleLesson() learner.LessonPage {
	page := learner.LessonPage{
		ID:         "hotel",
		TopicID:    "design",
		TopicTitle: "Design",
		Title:      "Designing a hotel",
		Text:       "A **hotel** has guests.",
		VideoURL:   "https://example.com/hotel",
	}
	exercises := sampleExercises()
	for i, name := range [][2]string{
		{"choice", "Choice"}, {"match", "Match"}, {"blanks", "Blanks"}, {"sort", "Sort"}, {"depend", "Depend"}, {"draw", "Draw"}, {"review", "Review"},
	} {
		page.Activities = append(page.Activities, learner.LessonActivity{
			ID:          name[0],
			Title:       name[1],
			Prompt:      "What fits?",
			Points:      10,
			IsCompleted: i < 2,
			Exercise:    exercises[i].View(),
		})
	}
	page.Activities[0].Story = "A small hotel by the sea."
	page.Activities[0].Hints = []learner.LessonHint{{ID: "choice-1", Text: "Look for a noun."}, {ID: "choice-2", Cost: 20}}
	return page
}

func TestLesson(t *testing.T) {
	study := &stubStudy{lesson: sampleLesson()}
	server := New(Config{Accounts: newStubAccounts(), Study: study})
	checkSample(t, server, "GET", "/api/lessons/hotel", "", 200, "responses/lesson")
	checkRequest(t, study.recorder, "hotel")
	checkSample(t, server, "PUT", "/api/me/lesson", "requests/remember-lesson", 204, "")
	checkRequest(t, study.recorder, "hotel")
}

func TestAnswerActivity(t *testing.T) {
	for sample, result := range map[string]learner.AnswerResult{
		"responses/answer-right":       {IsCorrect: true, PointsEarned: 10, Points: 40},
		"responses/answer-right-again": {IsCorrect: true, Points: 40},
		"responses/answer-wrong":       {Points: 30},
	} {
		study := &stubStudy{answer: result}
		server := New(Config{Accounts: newStubAccounts(), Study: study})
		checkSample(t, server, "POST", "/api/activities/review/answers", "requests/answer-peer-review", 200, sample)
		checkRequest(t, study.recorder, learner.ActivityAnswer{
			ActivityID: "review",
			Answer:     everyFlaw(),
			ReviewedID: "submission-1",
		})
	}
}

func TestAnswerActivityWithAPartTwice(t *testing.T) {
	study := &stubStudy{}
	body := `{"answer":{"kind":"COMPLETION","blanks":[{"id":"key","text":"a"},{"id":"key","text":"b"}]}}`
	server := New(Config{Accounts: newStubAccounts(), Study: study})
	checkRefusal(t, sendAs(t, "mint", server, "POST", "/api/activities/blanks/answers", []byte(body)), 422, "ANSWER_UNFIT")
	for _, body := range []string{`{}`, `{"answer":null}`, `{"answer":{"kind":"ESSAY"}}`, `{"answer":{"kind":"MATCHING"},"points":10}`} {
		checkRefusal(t, sendAs(t, "mint", server, "POST", "/api/activities/blanks/answers", []byte(body)), 400, "BAD_REQUEST")
	}
	checkRequest(t, study.recorder, nil)
}

func TestHintAndSubmission(t *testing.T) {
	study := &stubStudy{}
	server := New(Config{Accounts: newStubAccounts(), Study: study})
	checkSample(t, server, "PUT", "/api/activities/choice/hints/choice-2", "requests/open-hint", 200, "responses/hint")
	checkRequest(t, study.recorder, learner.HintRequest{ActivityID: "choice", HintID: "choice-2", Cost: 20})
	checkSample(t, server, "GET", "/api/activities/review/submission", "", 200, "responses/submission")
	checkRequest(t, study.recorder, "review")
}

func TestExams(t *testing.T) {
	exams := &stubExams{attempt: topicAttempt()}
	server := New(Config{Accounts: newStubAccounts(), Exams: exams})
	checkSample(t, server, "GET", "/api/exams", "", 200, "responses/exams")
	checkRequest(t, exams.recorder, "learner-1")
	checkSample(t, server, "GET", "/api/exams/design-exam", "", 200, "responses/exam")
	checkRequest(t, exams.recorder, "design-exam")
	checkSample(t, server, "PUT", "/api/exams/design-exam/attempts/attempt-1", "requests/submit-attempt", 200, "responses/attempt")
	checkRequest(t, exams.recorder, learner.ExamAnswers{
		AttemptID: "attempt-1",
		ExamID:    "design-exam",
		Revision:  3,
		Answers:   map[string]course.Answer{"entity": course.ChosenOptions{"a"}},
	})
	exams.attempt = placementAttempt()
	checkSample(t, server, "GET", "/api/attempts/attempt-2", "", 200, "responses/attempt-placement")
	checkRequest(t, exams.recorder, "attempt-2")
}

func TestExamAnswersThatDoNotFit(t *testing.T) {
	const path = "/api/exams/a/attempts/b"
	exams := &stubExams{}
	server := New(Config{Accounts: newStubAccounts(), Exams: exams})
	for name, body := range map[string]string{
		"question answered twice": `{"revision":1,"answers":[{"questionId":"entity","answer":{"kind":"MATCHING"}},{"questionId":"entity","answer":{"kind":"MATCHING"}}]}`,
		"part answered twice":     `{"revision":1,"answers":[{"questionId":"entity","answer":{"kind":"GROUPING","items":[{"item":"a","group":"b"},{"item":"a","group":"b"}]}}]}`,
	} {
		t.Run(name, func(t *testing.T) {
			response := sendAs(t, "mint", server, "PUT", path, []byte(body))
			checkRefusal(t, response, 422, "ANSWER_UNFIT")
			checkJSON(t, response.Body.Bytes(), readSample(t, "responses/refusal-unfit-question"))
		})
	}
	checkRefusal(t, sendAs(t, "mint", server, "PUT", path, []byte(`{"revision":1,"answers":[{"questionId":"entity"}]}`)), 400, "BAD_REQUEST")
	checkRequest(t, exams.recorder, nil)

	exams.err = &course.UnfitQuestionError{QuestionID: "entity"}
	response := sendAs(t, "mint", server, "PUT", path, readSample(t, "requests/submit-attempt"))
	checkJSON(t, response.Body.Bytes(), readSample(t, "responses/refusal-unfit-question"))
}

func TestStanding(t *testing.T) {
	joined := time.Date(2026, 12, 1, 3, 0, 0, 0, time.UTC)
	mint := learner.RankedLearner{ID: "learner-1", Name: "Mint", Points: 30, Rank: 1}
	learners := []learner.RankedLearner{mint, {ID: "learner-3", Name: "Ton", Points: 30, Rank: 1}, {ID: "learner-4", Name: "Fah", Points: 10, Rank: 3}}

	standing := &stubStanding{
		profile: learner.Profile{
			ID:       "learner-1",
			Name:     "Mint",
			Points:   30,
			Rank:     1,
			JoinedAt: joined,
			Badges:   []learner.EarnedBadge{{ExamID: "design-exam", Name: "Designer"}},
			Topics:   []learner.TopicProgress{{ID: "design", Title: "Design", CompletedCount: 2, ActivityCount: 8}},
		},
		leaderboard: learner.Leaderboard{Learners: learners, Viewer: &mint},
	}
	server := New(Config{Accounts: newStubAccounts(), Standing: standing})
	checkSample(t, server, "GET", "/api/learners/learner-1", "", 200, "responses/profile")
	checkRequest(t, standing.recorder, "learner-1")
	checkSample(t, server, "GET", "/api/leaderboard", "", 200, "responses/leaderboard")
	checkRequest(t, standing.recorder, "learner-1")

	standing.profile = learner.Profile{ID: "learner-2", Name: "Admin", JoinedAt: joined}
	standing.leaderboard.Viewer = nil
	checkSample(t, server, "GET", "/api/learners/learner-2", "", 200, "responses/profile-admin")
	checkSample(t, server, "GET", "/api/leaderboard", "", 200, "responses/leaderboard-admin")
}

func TestRefusalMatchesTheSample(t *testing.T) {
	server := New(Config{Accounts: newStubAccounts(), Study: &stubStudy{recorder: recorder{err: learner.ErrHintUnaffordable}}})
	response := sendAs(t, "mint", server, "PUT", "/api/activities/draw/hints/draw-1", readSample(t, "requests/open-hint"))
	checkJSON(t, response.Body.Bytes(), readSample(t, "responses/refusal"))
}

func TestLearnerRefusals(t *testing.T) {
	for _, tt := range []struct {
		err    error
		status int
		code   string
	}{
		{learner.ErrNotFound, 404, "NOT_FOUND"},
		{course.ErrNotFound, 404, "NOT_FOUND"},
		{course.ErrUnfitAnswer, 422, "ANSWER_UNFIT"},
		{learner.ErrHintChanged, 409, "HINT_CHANGED"},
		{learner.ErrHintOutOfOrder, 409, "HINT_OUT_OF_ORDER"},
		{learner.ErrHintUnaffordable, 409, "HINT_UNAFFORDABLE"},
		{learner.ErrReviewClosed, 409, "REVIEW_CLOSED"},
		{learner.ErrSubmissionGone, 409, "SUBMISSION_GONE"},
		{learner.ErrExamChanged, 409, "EXAM_CHANGED"},
		{learner.ErrExamClosed, 409, "EXAM_CLOSED"},
		{learner.ErrAttemptIDTaken, 409, "ATTEMPT_ID_TAKEN"},
		{learner.ErrTooManyAttempts, 429, "TOO_MANY_ATTEMPTS"},
		{learner.ErrNameInvalid, 422, "NAME_INVALID"},
	} {
		t.Run(tt.code, func(t *testing.T) {
			refusing := recorder{err: tt.err}
			accounts := newStubAccounts()
			accounts.err = tt.err
			server := New(Config{
				Accounts: accounts,
				Study:    &stubStudy{recorder: refusing},
				Exams:    &stubExams{recorder: refusing},
				Standing: &stubStanding{recorder: refusing},
			})
			for _, request := range [][3]string{
				{"PATCH", "/api/me", "rename"}, {"PUT", "/api/me/lesson", "remember-lesson"}, {"GET", "/api/course", ""}, {"GET", "/api/lessons/a", ""},
				{"POST", "/api/activities/a/answers", "answer-matching"}, {"PUT", "/api/activities/a/hints/b", "open-hint"}, {"GET", "/api/activities/a/submission", ""},
				{"GET", "/api/exams", ""}, {"GET", "/api/exams/a", ""}, {"PUT", "/api/exams/a/attempts/b", "submit-attempt"}, {"GET", "/api/attempts/a", ""},
				{"GET", "/api/learners/a", ""}, {"GET", "/api/leaderboard", ""},
			} {
				var body []byte
				if request[2] != "" {
					body = readSample(t, "requests/"+request[2])
				}
				checkRefusal(t, sendAs(t, "mint", server, request[0], request[1], body), tt.status, tt.code)
			}
		})
	}
}
