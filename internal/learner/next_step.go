package learner

import "slices"

// NextStep is what a learner should do next.
type NextStep struct {
	Kind StepKind
	// ID and Title are of the lesson or exam, and empty for the profile.
	ID    string
	Title string
}

// StepKind says where a NextStep leads.
type StepKind string

// The kinds of next step.
const (
	PlacementStep StepKind = "PLACEMENT_TEST"
	LessonStep    StepKind = "LESSON"
	ExamStep      StepKind = "EXAM"
	ProfileStep   StepKind = "PROFILE"
)

// courseProgress is what decides the next step. Lessons and exams are in the
// order of the course.
type courseProgress struct {
	// placementTest is nil when none is published.
	placementTest *examProgress
	lessons       []lessonProgress
	// exams holds the topic exams and the final exam.
	exams        []examProgress
	lastLessonID string
}

type lessonProgress struct {
	id             string
	title          string
	topicID        string
	completedCount int
	activityCount  int
	// isRecommended tells that the placement test recommends the topic.
	isRecommended bool
}

type examProgress struct {
	id    string
	title string
	// topicID is empty for the final exam.
	topicID  string
	isOpen   bool
	isPassed bool
}

func (l lessonProgress) isFinished() bool {
	return l.completedCount == l.activityCount
}

func (l lessonProgress) step() NextStep {
	return NextStep{
		Kind:  LessonStep,
		ID:    l.id,
		Title: l.title,
	}
}

func (e examProgress) step() NextStep {
	return NextStep{
		Kind:  ExamStep,
		ID:    e.id,
		Title: e.title,
	}
}

// nextStep returns the first step that applies, in the order of the design.
func nextStep(progress courseProgress) NextStep {
	lessons := progress.lessons
	hasStarted := slices.ContainsFunc(lessons, func(l lessonProgress) bool { return l.completedCount > 0 })
	if test := progress.placementTest; test != nil && test.isOpen && !hasStarted {
		return NextStep{
			Kind:  PlacementStep,
			ID:    test.id,
			Title: test.title,
		}
	}

	var last *lessonProgress
	if i := slices.IndexFunc(lessons, func(l lessonProgress) bool { return l.id == progress.lastLessonID }); i >= 0 && !lessons[i].isFinished() {
		last = &lessons[i]
	}
	if last != nil && last.completedCount > 0 {
		return last.step()
	}
	for _, exam := range progress.exams {
		if !exam.isPassed && isTopicFinished(lessons, exam.topicID) {
			return exam.step()
		}
	}
	if i := slices.IndexFunc(lessons, func(l lessonProgress) bool { return l.isRecommended && !l.isFinished() }); i >= 0 {
		return lessons[i].step()
	}
	if last != nil {
		return last.step()
	}
	if i := slices.IndexFunc(lessons, func(l lessonProgress) bool { return !l.isFinished() }); i >= 0 {
		return lessons[i].step()
	}
	if i := slices.IndexFunc(progress.exams, func(e examProgress) bool { return e.isOpen && !e.isPassed }); i >= 0 {
		return progress.exams[i].step()
	}
	return NextStep{Kind: ProfileStep}
}

// isTopicFinished reports whether the topic has lessons and all are finished.
func isTopicFinished(lessons []lessonProgress, topicID string) bool {
	hasLessons := false
	for _, lesson := range lessons {
		if lesson.topicID != topicID {
			continue
		}
		if !lesson.isFinished() {
			return false
		}
		hasLessons = true
	}
	return hasLessons
}
