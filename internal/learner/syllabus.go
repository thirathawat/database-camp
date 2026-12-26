package learner

import (
	"cmp"
	"context"
	"slices"

	"github.com/thirathawat/database-camp/internal/course"
)

// TopicLister lists the topics of the course.
type TopicLister interface {
	// List returns every topic in no particular order.
	List(ctx context.Context) ([]course.Document[course.Topic], error)
}

// LessonLister lists lessons.
type LessonLister interface {
	// List returns every lesson, with drafts, in no particular order.
	List(ctx context.Context) ([]course.Document[course.Lesson], error)
}

// ExamLister lists exams.
type ExamLister interface {
	// List returns every exam, with drafts and withdrawn ones, in no particular
	// order.
	List(ctx context.Context) ([]course.Document[course.Exam], error)
}

// syllabus is the course as learners can see it. Its published content is
// complete, which course.Editor keeps, so no published exercise is nil.
type syllabus struct {
	// topics holds those with a published lesson or topic exam, in the order of
	// the course.
	topics []syllabusTopic
	// placementTest and finalExam are nil when none is published.
	placementTest *course.Document[course.Exam]
	finalExam     *course.Document[course.Exam]
	// exams holds every exam by ID, also those that learners cannot see.
	exams map[string]course.Document[course.Exam]
}

type syllabusTopic struct {
	id      string
	content course.Topic
	// lessons holds the published ones in the order of the topic.
	lessons []course.Document[course.Lesson]
	// exam is nil when none is published.
	exam *course.Document[course.Exam]
}

func loadSyllabus(ctx context.Context, topics TopicLister, lessons LessonLister, exams ExamLister) (syllabus, error) {
	allTopics, err := topics.List(ctx)
	if err != nil {
		return syllabus{}, err
	}
	allLessons, err := lessons.List(ctx)
	if err != nil {
		return syllabus{}, err
	}
	allExams, err := exams.List(ctx)
	if err != nil {
		return syllabus{}, err
	}

	// The IDs break ties, so that the order is the same every time.
	slices.SortFunc(allTopics, func(a, b course.Document[course.Topic]) int {
		return cmp.Or(cmp.Compare(a.Content.Position, b.Content.Position), cmp.Compare(a.Content.Title, b.Content.Title), cmp.Compare(a.ID, b.ID))
	})
	slices.SortFunc(allLessons, func(a, b course.Document[course.Lesson]) int {
		return cmp.Or(cmp.Compare(a.Content.Position, b.Content.Position), cmp.Compare(a.Content.Title, b.Content.Title), cmp.Compare(a.ID, b.ID))
	})

	visible := syllabus{exams: map[string]course.Document[course.Exam]{}}
	topicExams := map[string]*course.Document[course.Exam]{}
	for _, exam := range allExams {
		visible.exams[exam.ID] = exam
		if !exam.Published {
			continue
		}
		switch exam.Content.Kind {
		case course.PlacementTest:
			visible.placementTest = &exam
		case course.TopicExam:
			topicExams[exam.Content.TopicID] = &exam
		case course.FinalExam:
			visible.finalExam = &exam
		}
	}
	for _, topic := range allTopics {
		entry := syllabusTopic{
			id:      topic.ID,
			content: topic.Content,
			exam:    topicExams[topic.ID],
		}
		for _, lesson := range allLessons {
			if lesson.Published && lesson.Content.TopicID == topic.ID {
				entry.lessons = append(entry.lessons, lesson)
			}
		}
		if len(entry.lessons) > 0 || entry.exam != nil {
			visible.topics = append(visible.topics, entry)
		}
	}
	return visible, nil
}

// publishedExams returns the exams that learners can see: the placement test,
// the topic exams in the order of the course and the final exam.
func (s syllabus) publishedExams() []course.Document[course.Exam] {
	var exams []course.Document[course.Exam]
	if s.placementTest != nil {
		exams = append(exams, *s.placementTest)
	}
	for _, topic := range s.topics {
		if topic.exam != nil {
			exams = append(exams, *topic.exam)
		}
	}
	if s.finalExam != nil {
		exams = append(exams, *s.finalExam)
	}
	return exams
}

// openExam returns the published exam that the learner who made the attempts in
// past can take. It returns course.ErrNotFound for an exam that was never
// published, and ErrExamClosed for one that is withdrawn or not open.
func (s syllabus) openExam(examID string, past history) (course.Document[course.Exam], error) {
	published := s.publishedExams()
	i := slices.IndexFunc(published, func(exam course.Document[course.Exam]) bool { return exam.ID == examID })
	switch {
	case i >= 0 && s.isOpen(published[i].Content.Kind, past):
		return published[i], nil
	case i >= 0 || s.exams[examID].WasPublished:
		return course.Document[course.Exam]{}, ErrExamClosed
	default:
		return course.Document[course.Exam]{}, course.ErrNotFound
	}
}

// isOpen reports whether a published exam of the kind can be taken by the
// learner who made the attempts in past.
func (s syllabus) isOpen(kind course.ExamKind, past history) bool {
	switch kind {
	case course.PlacementTest:
		_, hasTaken := past.placementTest()
		return !hasTaken
	case course.FinalExam:
		return s.hasPassedEveryTopicExam(past)
	default:
		return true
	}
}

// hasPassedEveryTopicExam reports whether there is a published topic exam and
// past passed all of them.
func (s syllabus) hasPassedEveryTopicExam(past history) bool {
	hasExam := false
	for _, topic := range s.topics {
		if topic.exam == nil {
			continue
		}
		if !past.hasPassed(topic.exam.ID) {
			return false
		}
		hasExam = true
	}
	return hasExam
}

// result returns attempt with what the course says about it now.
func (s syllabus) result(attempt Attempt) AttemptResult {
	graded := attempt.Graded()
	result := AttemptResult{
		AttemptSummary: graded.summary(),
		TopicID:        attempt.TopicID,
		Questions:      attempt.Result.Questions,
	}
	// A withdrawn placement test can be saved with a badge.
	if attempt.Kind != course.PlacementTest {
		result.BadgeName = s.exams[attempt.ExamID].Content.Badge.Name
	}
	for _, topic := range s.topics {
		if graded.recommends(topic.id) {
			result.RecommendedTopics = append(result.RecommendedTopics, TopicRef{
				ID:    topic.id,
				Title: topic.content.Title,
			})
		}
	}
	return result
}
