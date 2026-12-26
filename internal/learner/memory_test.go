package learner

import (
	"cmp"
	"context"
	"errors"
	"math/rand/v2"
	"slices"
	"sync"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

var errStorage = errors.New("storage is down")

// faults names the operations of a memory store that return errStorage.
type faults map[string]bool

func (f faults) check(operation string) error {
	if f[operation] {
		return errStorage
	}
	return nil
}

// memoryLearners keeps learners in memory. One lock around every method stands
// for the conditional updates and unique indexes of a database.
type memoryLearners struct {
	mu       sync.Mutex
	learners map[string]Learner
	// resets holds the reset link of each learner who has one, by learner ID.
	resets map[string]PasswordReset
	fails  faults
	// afterFindByEmail stands for a request that competes right after the next
	// FindByEmail.
	afterFindByEmail func()
}

func newMemoryLearners(learners ...Learner) *memoryLearners {
	store := &memoryLearners{learners: map[string]Learner{}, resets: map[string]PasswordReset{}, fails: faults{}}
	for _, learner := range learners {
		store.learners[learner.ID] = learner
	}
	return store
}

func (s *memoryLearners) find(matches func(Learner) bool) (Learner, bool) {
	for _, learner := range s.learners {
		if matches(learner) {
			learner.CompletedActivityIDs = slices.Clone(learner.CompletedActivityIDs)
			learner.OpenedHints = slices.Clone(learner.OpenedHints)
			return learner, true
		}
	}
	return Learner{}, false
}

func (s *memoryLearners) Create(_ context.Context, learner Learner) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.find(func(other Learner) bool { return other.Email == learner.Email }); ok {
		return ErrEmailTaken
	}
	if err := s.fails.check("create"); err != nil {
		return err
	}
	s.learners[learner.ID] = learner
	return nil
}

func (s *memoryLearners) Find(_ context.Context, id string) (Learner, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	learner, ok := s.find(func(other Learner) bool { return other.ID == id })
	if !ok {
		return Learner{}, ErrNotFound
	}
	return learner, s.fails.check("find")
}

func (s *memoryLearners) FindByEmail(_ context.Context, email string) (Learner, error) {
	if compete := s.afterFindByEmail; compete != nil {
		s.afterFindByEmail = nil
		defer compete()
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("find by email"); err != nil {
		return Learner{}, err
	}
	learner, ok := s.find(func(other Learner) bool { return other.Email == email })
	if !ok {
		return Learner{}, ErrNotFound
	}
	return learner, nil
}

// update changes the learner with id.
func (s *memoryLearners) update(operation, id string, change func(*Learner)) error {
	if err := s.fails.check(operation); err != nil {
		return err
	}
	learner, ok := s.learners[id]
	if !ok {
		return ErrNotFound
	}
	change(&learner)
	s.learners[id] = learner
	return nil
}

func (s *memoryLearners) Rename(_ context.Context, id, name string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.update("rename", id, func(l *Learner) { l.Name = name })
}

func (s *memoryLearners) AppointAdmin(_ context.Context, email string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	learner, ok := s.find(func(other Learner) bool { return other.Email == email })
	if !ok {
		return ErrNotFound
	}
	return s.update("appoint", learner.ID, func(l *Learner) { l.Role = RoleAdmin })
}

func (s *memoryLearners) SetPasswordReset(_ context.Context, email string, reset PasswordReset) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("set password reset"); err != nil {
		return err
	}
	learner, ok := s.find(func(other Learner) bool { return other.Email == email })
	if !ok {
		return ErrNotFound
	}
	s.resets[learner.ID] = reset
	return nil
}

func (s *memoryLearners) ResetPassword(_ context.Context, change PasswordChange) (Learner, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("reset password"); err != nil {
		return Learner{}, err
	}
	for id, reset := range s.resets {
		if reset.TokenHash == change.TokenHash && change.At.Before(reset.ExpiresAt) {
			delete(s.resets, id)
			learner := s.learners[id]
			learner.PasswordHash = change.PasswordHash
			learner.PasswordVersion++
			s.learners[id] = learner
			return learner, nil
		}
	}
	return Learner{}, ErrNotFound
}

func (s *memoryLearners) SetLastLesson(_ context.Context, last LastLesson) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.update("remember", last.LearnerID, func(l *Learner) { l.LastLessonID = last.LessonID })
}

func (s *memoryLearners) CompleteActivity(_ context.Context, completion Completion) (int, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	isFirst := false
	err := s.update("complete", completion.LearnerID, func(l *Learner) {
		if isFirst = !l.hasCompleted(completion.ActivityID); isFirst {
			l.CompletedActivityIDs = append(l.CompletedActivityIDs, completion.ActivityID)
			l.Points += completion.Points
		}
	})
	return s.learners[completion.LearnerID].Points, isFirst, err
}

func (s *memoryLearners) OpenHint(_ context.Context, purchase HintPurchase) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var refusal error
	err := s.update("open hint", purchase.LearnerID, func(l *Learner) {
		switch {
		case l.hasOpened(purchase.Hint):
		case l.Points < purchase.Cost:
			refusal = ErrHintUnaffordable
		default:
			l.Points -= purchase.Cost
			l.OpenedHints = append(l.OpenedHints, purchase.Hint)
		}
	})
	return s.learners[purchase.LearnerID].Points, errors.Join(err, refusal)
}

// ranked returns the learners who are not admins, as the leaderboard lists them.
func (s *memoryLearners) ranked() []Learner {
	var ranked []Learner
	for _, learner := range s.learners {
		if learner.Role != RoleAdmin {
			ranked = append(ranked, learner)
		}
	}
	slices.SortFunc(ranked, func(a, b Learner) int {
		return cmp.Or(cmp.Compare(b.Points, a.Points), a.CreatedAt.Compare(b.CreatedAt))
	})
	return ranked
}

func (s *memoryLearners) ListTop(_ context.Context, limit int) ([]ScoredLearner, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var top []ScoredLearner
	for _, learner := range s.ranked() {
		top = append(top, ScoredLearner{ID: learner.ID, Name: learner.Name, Points: learner.Points})
	}
	return top[:min(limit, len(top))], s.fails.check("list top")
}

func (s *memoryLearners) CountAbove(_ context.Context, points int) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	count := 0
	for _, learner := range s.ranked() {
		if learner.Points > points {
			count++
		}
	}
	return count, s.fails.check("count above")
}

type memorySessions struct {
	mu       sync.Mutex
	sessions map[string]Session
	fails    faults
}

func newMemorySessions() *memorySessions {
	return &memorySessions{sessions: map[string]Session{}, fails: faults{}}
}

func (s *memorySessions) Create(_ context.Context, session Session) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("create"); err != nil {
		return err
	}
	s.sessions[session.TokenHash] = session
	return nil
}

func (s *memorySessions) Find(_ context.Context, tokenHash string) (Session, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("find"); err != nil {
		return Session{}, err
	}
	session, ok := s.sessions[tokenHash]
	if !ok {
		return Session{}, ErrNotFound
	}
	return session, nil
}

func (s *memorySessions) Renew(_ context.Context, tokenHash string, expiresAt time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("renew"); err != nil {
		return err
	}
	if session, ok := s.sessions[tokenHash]; ok {
		session.ExpiresAt = expiresAt
		s.sessions[tokenHash] = session
	}
	return nil
}

func (s *memorySessions) Delete(_ context.Context, tokenHash string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("delete"); err != nil {
		return err
	}
	delete(s.sessions, tokenHash)
	return nil
}

type triesWindow struct {
	count     int
	expiresAt time.Time
}

type memorySignInTries struct {
	mu      sync.Mutex
	windows map[string]triesWindow
	fails   faults
}

func newMemorySignInTries() *memorySignInTries {
	return &memorySignInTries{windows: map[string]triesWindow{}, fails: faults{}}
}

func (s *memorySignInTries) Add(_ context.Context, try SignInTry) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("add"); err != nil {
		return 0, err
	}
	window := s.windows[try.AddressHash]
	if !try.At.Before(window.expiresAt) {
		window = triesWindow{expiresAt: try.At.Add(try.Window)}
	}
	window.count++
	s.windows[try.AddressHash] = window
	return window.count, nil
}

func (s *memorySignInTries) Delete(_ context.Context, addressHash string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("delete"); err != nil {
		return err
	}
	delete(s.windows, addressHash)
	return nil
}

// memoryContent keeps authored content of one type.
type memoryContent[T any] struct {
	documents []course.Document[T]
	fails     faults
}

func newMemoryContent[T any](documents ...course.Document[T]) *memoryContent[T] {
	return &memoryContent[T]{documents: documents, fails: faults{}}
}

func (s *memoryContent[T]) List(context.Context) ([]course.Document[T], error) {
	return slices.Clone(s.documents), s.fails.check("list")
}

func (s *memoryContent[T]) Find(_ context.Context, id string) (course.Document[T], error) {
	i := s.index(id)
	if i < 0 {
		return course.Document[T]{}, course.ErrNotFound
	}
	return s.documents[i], s.fails.check("find")
}

func (s *memoryContent[T]) index(id string) int {
	return slices.IndexFunc(s.documents, func(document course.Document[T]) bool { return document.ID == id })
}

// document returns the document with id for a test to change.
func (s *memoryContent[T]) document(id string) *course.Document[T] {
	return &s.documents[s.index(id)]
}

type memoryLessons struct{ *memoryContent[course.Lesson] }

func (s memoryLessons) FindPublishedByActivity(_ context.Context, activityID string) (course.Document[course.Lesson], error) {
	for _, lesson := range s.documents {
		if _, ok := lesson.Content.Activity(activityID); ok && lesson.Published {
			return lesson, s.fails.check("find by activity")
		}
	}
	return course.Document[course.Lesson]{}, course.ErrNotFound
}

type memoryAttempts struct {
	mu       sync.Mutex
	attempts map[string]Attempt
	fails    faults
	// beforeCreate stands for a request that competes with the next Create.
	beforeCreate func()
	// afterRead stands for a request that competes right after the first read,
	// whichever read that is.
	afterRead func()
}

func newMemoryAttempts(attempts ...Attempt) *memoryAttempts {
	store := &memoryAttempts{attempts: map[string]Attempt{}, fails: faults{}}
	for _, attempt := range attempts {
		store.attempts[attempt.ID] = attempt
	}
	return store
}

func (s *memoryAttempts) ListByLearner(_ context.Context, learnerID string) ([]GradedAttempt, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var attempts []GradedAttempt
	for _, attempt := range s.attempts {
		if attempt.LearnerID == learnerID {
			attempts = append(attempts, attempt.Graded())
		}
	}
	s.competeAfterRead()
	return attempts, s.fails.check("list")
}

func (s *memoryAttempts) Find(_ context.Context, id string) (Attempt, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("find"); err != nil {
		return Attempt{}, err
	}
	attempt, ok := s.attempts[id]
	s.competeAfterRead()
	if !ok {
		return Attempt{}, ErrNotFound
	}
	return attempt, nil
}

func (s *memoryAttempts) competeAfterRead() {
	if compete := s.afterRead; compete != nil {
		s.afterRead = nil
		compete()
	}
}

// Create reports a taken placement test before a taken ID, as a database with
// both unique indexes may.
func (s *memoryAttempts) Create(_ context.Context, attempt Attempt) error {
	if compete := s.beforeCreate; compete != nil {
		s.beforeCreate = nil
		compete()
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("create"); err != nil {
		return err
	}
	for _, saved := range s.attempts {
		if attempt.Kind == course.PlacementTest && saved.Kind == course.PlacementTest && saved.LearnerID == attempt.LearnerID {
			return ErrPlacementTaken
		}
	}
	if _, ok := s.attempts[attempt.ID]; ok {
		return ErrAttemptIDTaken
	}
	s.attempts[attempt.ID] = attempt
	return nil
}

type memorySubmissions struct {
	mu          sync.Mutex
	submissions []Submission
	fails       faults
}

func newMemorySubmissions(submissions ...Submission) *memorySubmissions {
	return &memorySubmissions{submissions: submissions, fails: faults{}}
}

func (s *memorySubmissions) Keep(_ context.Context, submission Submission) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("keep"); err != nil {
		return err
	}
	isKept := slices.ContainsFunc(s.submissions, func(kept Submission) bool {
		return kept.ActivityID == submission.ActivityID && kept.LearnerID == submission.LearnerID
	})
	if !isKept {
		s.submissions = append(s.submissions, submission)
	}
	return nil
}

func (s *memorySubmissions) Has(_ context.Context, authorship Authorship) (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return slices.ContainsFunc(s.submissions, func(kept Submission) bool {
		return kept.ActivityID == authorship.ActivityID && kept.LearnerID == authorship.LearnerID
	}), s.fails.check("has")
}

func (s *memorySubmissions) FindOfAnother(_ context.Context, sought SoughtSubmission) (Submission, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("find"); err != nil {
		return Submission{}, err
	}
	for _, kept := range s.submissions {
		if kept.ID == sought.ID && kept.ActivityID == sought.ActivityID && kept.LearnerID != sought.ReviewerID {
			return kept, nil
		}
	}
	return Submission{}, ErrNotFound
}

func (s *memorySubmissions) FindRandomOfAnother(_ context.Context, scope ReviewScope) (Submission, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.fails.check("random"); err != nil {
		return Submission{}, err
	}
	var others []Submission
	for _, kept := range s.submissions {
		if kept.ActivityID == scope.ActivityID && kept.LearnerID != scope.ReviewerID {
			others = append(others, kept)
		}
	}
	if len(others) == 0 {
		return Submission{}, ErrNotFound
	}
	return others[rand.IntN(len(others))], nil
}
