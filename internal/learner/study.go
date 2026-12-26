package learner

import (
	"context"
	"slices"

	"github.com/thirathawat/database-camp/internal/course"
)

// LessonReader reads lessons.
type LessonReader interface {
	LessonLister
	// Find returns course.ErrNotFound when there is no lesson with id.
	Find(ctx context.Context, id string) (course.Document[course.Lesson], error)
	// FindPublishedByActivity returns the published lesson that holds the
	// activity, or course.ErrNotFound.
	FindPublishedByActivity(ctx context.Context, activityID string) (course.Document[course.Lesson], error)
}

// ProgressStore records what a learner did in the lessons. Each method changes
// only what it names.
type ProgressStore interface {
	// SetLastLesson remembers the lesson that the learner opened last.
	SetLastLesson(ctx context.Context, last LastLesson) error
	// CompleteActivity marks the activity completed and adds its points, in one
	// step and only when it is not completed yet, so that competing calls give
	// the points once. total is what the learner has afterwards, and isFirst
	// tells that this call completed the activity.
	CompleteActivity(ctx context.Context, completion Completion) (total int, isFirst bool, err error)
	// OpenHint opens the hint and takes its cost, in one step and only when the
	// hint is closed and the points cover the cost, so that competing calls pay
	// once and the points never fall below zero. points is what the learner has
	// afterwards. It succeeds without charge for an open hint, and returns
	// ErrHintUnaffordable for a closed one that costs more than the points.
	OpenHint(ctx context.Context, purchase HintPurchase) (points int, err error)
}

// LastLesson is the lesson that a learner opened last.
type LastLesson struct {
	LearnerID string
	LessonID  string
}

// Completion is an activity that a learner answered right.
type Completion struct {
	LearnerID  string
	ActivityID string
	Points     int
}

// HintPurchase is a hint that a learner wants to open.
type HintPurchase struct {
	LearnerID string
	Hint      HintKey
	Cost      int
}

// Study is what a learner does with the lessons.
type Study struct {
	topics      TopicLister
	lessons     LessonReader
	exams       ExamLister
	attempts    AttemptLister
	progress    ProgressStore
	submissions SubmissionStore
}

// NewStudy returns the study of the course in topics, lessons and exams.
func NewStudy(topics TopicLister, lessons LessonReader, exams ExamLister, attempts AttemptLister, progress ProgressStore, submissions SubmissionStore) *Study {
	return &Study{
		topics:      topics,
		lessons:     lessons,
		exams:       exams,
		attempts:    attempts,
		progress:    progress,
		submissions: submissions,
	}
}

// CoursePage is the course as one learner sees it.
type CoursePage struct {
	Topics   []CourseTopic
	NextStep NextStep
}

// CourseTopic is a topic with the progress of the learner.
type CourseTopic struct {
	ID      string
	Title   string
	Summary string
	// IsRecommended tells that the placement test recommends the topic.
	IsRecommended bool
	Lessons       []LessonSummary
	// Exam is nil when the topic has none.
	Exam *TopicExamStatus
}

// LessonSummary is a lesson in the course page.
type LessonSummary struct {
	ID             string
	Title          string
	ActivityCount  int
	CompletedCount int
	HasVideo       bool
}

// TopicExamStatus is the exam of a topic in the course page.
type TopicExamStatus struct {
	ID       string
	IsPassed bool
}

// ReadCoursePage returns the topics with the progress of learner and what to do
// next.
func (s *Study) ReadCoursePage(ctx context.Context, learner Learner) (CoursePage, error) {
	visible, err := loadSyllabus(ctx, s.topics, s.lessons, s.exams)
	if err != nil {
		return CoursePage{}, err
	}
	attempts, err := s.attempts.ListByLearner(ctx, learner.ID)
	if err != nil {
		return CoursePage{}, err
	}
	past := history(attempts)
	placement, _ := past.placementTest()
	progress := courseProgress{lastLessonID: learner.LastLessonID}

	var page CoursePage
	for _, topic := range visible.topics {
		entry := CourseTopic{
			ID:            topic.id,
			Title:         topic.content.Title,
			Summary:       topic.content.Summary,
			IsRecommended: placement.recommends(topic.id),
		}
		for _, lesson := range topic.lessons {
			summary := LessonSummary{
				ID:             lesson.ID,
				Title:          lesson.Content.Title,
				HasVideo:       lesson.Content.VideoURL != "",
				ActivityCount:  len(lesson.Content.Activities),
				CompletedCount: learner.completedCount(lesson.Content),
			}
			entry.Lessons = append(entry.Lessons, summary)
			progress.lessons = append(progress.lessons, lessonProgress{
				id:             summary.ID,
				title:          summary.Title,
				topicID:        topic.id,
				isRecommended:  entry.IsRecommended,
				completedCount: summary.CompletedCount,
				activityCount:  summary.ActivityCount,
			})
		}
		if topic.exam != nil {
			entry.Exam = &TopicExamStatus{
				ID:       topic.exam.ID,
				IsPassed: past.hasPassed(topic.exam.ID),
			}
		}
		page.Topics = append(page.Topics, entry)
	}

	for _, exam := range visible.publishedExams() {
		status := examProgress{
			id:       exam.ID,
			title:    exam.Content.Title,
			topicID:  exam.Content.TopicID,
			isOpen:   visible.isOpen(exam.Content.Kind, past),
			isPassed: past.hasPassed(exam.ID),
		}
		if exam.Content.Kind == course.PlacementTest {
			progress.placementTest = &status
		} else {
			progress.exams = append(progress.exams, status)
		}
	}
	page.NextStep = nextStep(progress)
	return page, nil
}

// LessonPage is a lesson as one learner sees it.
type LessonPage struct {
	ID         string
	TopicID    string
	TopicTitle string
	Title      string
	Text       string
	// VideoURL is empty when the lesson has no video.
	VideoURL   string
	Activities []LessonActivity
}

// LessonActivity is an activity without its solution.
type LessonActivity struct {
	ID          string
	Title       string
	Story       string
	Prompt      string
	Points      int
	IsCompleted bool
	Exercise    course.View
	Hints       []LessonHint
}

// LessonHint is a hint in a lesson. Text is empty while the learner has not
// opened the hint.
type LessonHint struct {
	ID   string
	Cost int
	Text string
}

// ReadLesson returns a published lesson, or course.ErrNotFound.
func (s *Study) ReadLesson(ctx context.Context, learner Learner, lessonID string) (LessonPage, error) {
	lesson, topic, err := s.findPublishedLesson(ctx, lessonID)
	if err != nil {
		return LessonPage{}, err
	}

	content := lesson.Content
	page := LessonPage{
		ID:         lesson.ID,
		TopicID:    content.TopicID,
		TopicTitle: topic.Title,
		Title:      content.Title,
		Text:       content.Text,
		VideoURL:   content.VideoURL,
	}
	for _, activity := range content.Activities {
		entry := LessonActivity{
			ID:          activity.ID,
			Title:       activity.Title,
			Story:       activity.Story,
			Prompt:      activity.Prompt,
			Points:      activity.Points,
			IsCompleted: learner.hasCompleted(activity.ID),
			Exercise:    activity.Exercise.View(),
		}
		for _, hint := range activity.Hints {
			shown := LessonHint{
				ID:   hint.ID,
				Cost: hint.Cost,
			}
			if learner.hasOpened(HintKey{ActivityID: activity.ID, HintID: hint.ID}) {
				shown.Text = hint.Text
			}
			entry.Hints = append(entry.Hints, shown)
		}
		page.Activities = append(page.Activities, entry)
	}
	return page, nil
}

// RememberLesson records that learner opened the published lesson last. It
// returns course.ErrNotFound for another lesson.
func (s *Study) RememberLesson(ctx context.Context, learner Learner, lessonID string) error {
	if _, _, err := s.findPublishedLesson(ctx, lessonID); err != nil {
		return err
	}
	return s.progress.SetLastLesson(ctx, LastLesson{
		LearnerID: learner.ID,
		LessonID:  lessonID,
	})
}

// findPublishedLesson returns the lesson and its topic, or course.ErrNotFound when
// learners cannot see it. A published lesson is complete, because course.Editor
// keeps it so.
func (s *Study) findPublishedLesson(ctx context.Context, lessonID string) (course.Document[course.Lesson], course.Topic, error) {
	lesson, err := s.lessons.Find(ctx, lessonID)
	if err != nil {
		return course.Document[course.Lesson]{}, course.Topic{}, err
	}
	if !lesson.Published {
		return course.Document[course.Lesson]{}, course.Topic{}, course.ErrNotFound
	}
	topic, err := s.findTopic(ctx, lesson.Content)
	if err != nil {
		return course.Document[course.Lesson]{}, course.Topic{}, err
	}
	return lesson, topic, nil
}

// findTopic returns the topic of the lesson. A lesson whose topic no longer
// exists is not found, like an unpublished one.
func (s *Study) findTopic(ctx context.Context, lesson course.Lesson) (course.Topic, error) {
	topics, err := s.topics.List(ctx)
	if err != nil {
		return course.Topic{}, err
	}
	i := slices.IndexFunc(topics, func(t course.Document[course.Topic]) bool { return t.ID == lesson.TopicID })
	if i < 0 {
		return course.Topic{}, course.ErrNotFound
	}
	return topics[i].Content, nil
}
