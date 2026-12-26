package learner

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

// Errors of an exam.
var (
	// ErrExamClosed tells that the exam is withdrawn or not open to the learner.
	ErrExamClosed = errors.New("exam is not open")
	// ErrExamChanged tells that the exam has another revision than the answers.
	ErrExamChanged = errors.New("exam was changed meanwhile")
	// ErrAttemptIDTaken tells that the ID belongs to an attempt of another
	// learner or exam.
	ErrAttemptIDTaken = errors.New("attempt ID is taken")
	// ErrPlacementTaken tells that the learner has an attempt at a placement
	// test. Only an AttemptStore returns it.
	ErrPlacementTaken = errors.New("placement test was taken")
	// ErrTooManyAttempts tells that the learner submitted too many attempts
	// within the last hour.
	ErrTooManyAttempts = errors.New("too many attempts within an hour")
)

// AttemptStore keeps the attempts at exams.
type AttemptStore interface {
	AttemptLister
	// Find returns ErrNotFound when there is no attempt with id.
	Find(ctx context.Context, id string) (Attempt, error)
	// Create adds attempt. It adds nothing and returns ErrAttemptIDTaken when an
	// attempt has the ID, or ErrPlacementTaken when attempt is of a placement
	// test and the learner has one at any placement test, also when both are
	// added at the same moment. When both apply, it may return either.
	Create(ctx context.Context, attempt Attempt) error
}

// A learner can save maxAttemptsPerHour attempts within an hour, over all exams
// together. Attempts that are sent at the same moment can pass it by as many as
// are sent at once, which is accepted because the limit only protects the load.
const maxAttemptsPerHour = 20

// Exams is what a learner does with exams.
type Exams struct {
	topics   TopicLister
	lessons  LessonLister
	exams    ExamLister
	attempts AttemptStore
	now      func() time.Time
}

// NewExams returns the exams of the course in topics, lessons and exams.
func NewExams(topics TopicLister, lessons LessonLister, exams ExamLister, attempts AttemptStore, now func() time.Time) *Exams {
	return &Exams{
		topics:   topics,
		lessons:  lessons,
		exams:    exams,
		attempts: attempts,
		now:      now,
	}
}

// ExamOverview is the exams of the course and the attempts of one learner.
type ExamOverview struct {
	// Exams holds the published ones: the placement test, the topic exams in the
	// order of the course and the final exam.
	Exams []ExamStatus
	// Attempts is in the order from newest to oldest.
	Attempts []AttemptSummary
}

// ExamStatus is a published exam and where the learner stands with it.
type ExamStatus struct {
	ID   string
	Kind course.ExamKind
	// TopicID is set for a topic exam only.
	TopicID string
	Title   string
	// BadgeName is empty for a placement test.
	BadgeName     string
	QuestionCount int
	IsOpen        bool
	IsPassed      bool
}

// OpenExam is an exam that a learner can take, without its solutions.
type OpenExam struct {
	ID          string
	Kind        course.ExamKind
	Title       string
	Instruction string
	BadgeName   string
	// Revision goes back with the answers.
	Revision  int
	Questions []OpenQuestion
}

// OpenQuestion is a question without its solution.
type OpenQuestion struct {
	ID       string
	Story    string
	Prompt   string
	Exercise course.View
}

// ExamAnswers is what a learner submits to an exam.
type ExamAnswers struct {
	// AttemptID is made by the sender, so that sending the answers again does not
	// make a second attempt.
	AttemptID string
	ExamID    string
	// Revision is that of the exam that was answered.
	Revision int
	// Answers are by question ID. A question without one is unanswered.
	Answers map[string]course.Answer
}

// ReadOverview returns the exams and whether each is open to learner, and the
// attempts of learner.
func (e *Exams) ReadOverview(ctx context.Context, learner Learner) (ExamOverview, error) {
	visible, past, err := e.load(ctx, learner)
	if err != nil {
		return ExamOverview{}, err
	}

	var overview ExamOverview
	for _, exam := range visible.publishedExams() {
		content := exam.Content
		overview.Exams = append(overview.Exams, ExamStatus{
			ID:            exam.ID,
			Kind:          content.Kind,
			TopicID:       content.TopicID,
			Title:         content.Title,
			BadgeName:     content.Badge.Name,
			QuestionCount: len(content.Questions),
			IsOpen:        visible.isOpen(content.Kind, past),
			IsPassed:      past.hasPassed(exam.ID),
		})
	}
	slices.SortFunc(past, func(a, b GradedAttempt) int { return b.SubmittedAt.Compare(a.SubmittedAt) })
	for _, attempt := range past {
		overview.Attempts = append(overview.Attempts, attempt.summary())
	}
	return overview, nil
}

// ReadExam returns an exam for learner to take. It returns course.ErrNotFound or
// ErrExamClosed.
func (e *Exams) ReadExam(ctx context.Context, learner Learner, examID string) (OpenExam, error) {
	visible, past, err := e.load(ctx, learner)
	if err != nil {
		return OpenExam{}, err
	}
	exam, err := visible.openExam(examID, past)
	if err != nil {
		return OpenExam{}, err
	}

	content := exam.Content
	open := OpenExam{
		ID:          exam.ID,
		Kind:        content.Kind,
		Title:       content.Title,
		Instruction: content.Instruction,
		BadgeName:   content.Badge.Name,
		Revision:    exam.Revision,
	}
	for _, question := range content.Questions {
		open.Questions = append(open.Questions, OpenQuestion{
			ID:       question.ID,
			Story:    question.Story,
			Prompt:   question.Prompt,
			Exercise: question.Exercise.View(),
		})
	}
	return open, nil
}

// Submit grades and saves the answers of learner. Answers with the ID of a
// saved attempt of the same learner and exam get that attempt, whatever the exam
// is like now and however many attempts the learner saved. It returns
// course.ErrNotFound, ErrExamClosed, ErrExamChanged, ErrAttemptIDTaken,
// ErrTooManyAttempts or a *course.UnfitQuestionError.
func (e *Exams) Submit(ctx context.Context, learner Learner, answers ExamAnswers) (AttemptResult, error) {
	visible, past, err := e.load(ctx, learner)
	if err != nil {
		return AttemptResult{}, err
	}
	// NOTE: this comes after load. An attempt saved in between closes a placement
	// test, and it has to be found here so that its learner still gets the result.
	attempt, err := e.findSaved(ctx, learner, answers)
	if errors.Is(err, ErrNotFound) {
		attempt, err = e.record(ctx, learner, visible, past, answers)
	}
	if err != nil {
		return AttemptResult{}, err
	}
	return visible.result(attempt), nil
}

// ReadAttempt returns one of the attempts of learner, or ErrNotFound.
func (e *Exams) ReadAttempt(ctx context.Context, learner Learner, attemptID string) (AttemptResult, error) {
	attempt, err := e.attempts.Find(ctx, attemptID)
	if err != nil {
		return AttemptResult{}, err
	}
	if attempt.LearnerID != learner.ID {
		return AttemptResult{}, ErrNotFound
	}
	visible, err := loadSyllabus(ctx, e.topics, e.lessons, e.exams)
	if err != nil {
		return AttemptResult{}, err
	}
	return visible.result(attempt), nil
}

// findSaved returns the attempt that was saved for answers before. It returns
// ErrNotFound when there is none, or ErrAttemptIDTaken.
func (e *Exams) findSaved(ctx context.Context, learner Learner, answers ExamAnswers) (Attempt, error) {
	attempt, err := e.attempts.Find(ctx, answers.AttemptID)
	if err != nil {
		return Attempt{}, err
	}
	if attempt.LearnerID != learner.ID || attempt.ExamID != answers.ExamID {
		return Attempt{}, ErrAttemptIDTaken
	}
	return attempt, nil
}

// record grades answers to an open exam and saves the attempt.
func (e *Exams) record(ctx context.Context, learner Learner, visible syllabus, past history, answers ExamAnswers) (Attempt, error) {
	exam, err := visible.openExam(answers.ExamID, past)
	if err != nil {
		return Attempt{}, err
	}
	if exam.Revision != answers.Revision {
		return Attempt{}, ErrExamChanged
	}
	now := e.now()
	if past.countSubmittedAfter(now.Add(-time.Hour)) >= maxAttemptsPerHour {
		return Attempt{}, ErrTooManyAttempts
	}
	content := exam.Content
	result, err := content.Grade(answers.Answers)
	if err != nil {
		return Attempt{}, err
	}

	attempt := Attempt{
		ID:          answers.AttemptID,
		LearnerID:   learner.ID,
		ExamID:      exam.ID,
		Kind:        content.Kind,
		TopicID:     content.TopicID,
		Title:       content.Title,
		Result:      result,
		IsPassed:    content.Kind != course.PlacementTest && result.Passed(),
		SubmittedAt: now,
	}
	err = e.attempts.Create(ctx, attempt)
	if errors.Is(err, ErrAttemptIDTaken) || errors.Is(err, ErrPlacementTaken) {
		// Another request saved an attempt since the lookup, maybe this one.
		saved, err := e.findSaved(ctx, learner, answers)
		if errors.Is(err, ErrNotFound) {
			return Attempt{}, ErrExamClosed
		}
		return saved, err
	}
	if err != nil {
		return Attempt{}, err
	}
	return attempt, nil
}

// load returns the visible course and the attempts of learner.
func (e *Exams) load(ctx context.Context, learner Learner) (syllabus, history, error) {
	visible, err := loadSyllabus(ctx, e.topics, e.lessons, e.exams)
	if err != nil {
		return syllabus{}, nil, err
	}
	attempts, err := e.attempts.ListByLearner(ctx, learner.ID)
	if err != nil {
		return syllabus{}, nil, err
	}
	return visible, attempts, nil
}
