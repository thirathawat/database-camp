package learner

import "testing"

func lesson(id, topicID string, completed, activities int) lessonProgress {
	return lessonProgress{id: id, title: "Lesson " + id, topicID: topicID, completedCount: completed, activityCount: activities}
}

func recommended(l lessonProgress) lessonProgress {
	l.isRecommended = true
	return l
}

func exam(id, topicID string) examProgress {
	return examProgress{id: id, title: "Exam " + id, topicID: topicID, isOpen: true}
}

func passed(e examProgress) examProgress {
	e.isPassed = true
	return e
}

func closed(e examProgress) examProgress {
	e.isOpen = false
	return e
}

func TestNextStep(t *testing.T) {
	placement := exam("placement", "")
	takenPlacement := closed(placement)
	toLesson := func(id string) NextStep { return NextStep{Kind: LessonStep, ID: id, Title: "Lesson " + id} }
	toExam := func(id string) NextStep { return NextStep{Kind: ExamStep, ID: id, Title: "Exam " + id} }
	toPlacement := NextStep{Kind: PlacementStep, ID: "placement", Title: "Exam placement"}
	tests := []struct {
		name     string
		progress courseProgress
		want     NextStep
	}{
		{"placement test before the first activity",
			courseProgress{placementTest: &placement, lessons: []lessonProgress{lesson("a", "design", 0, 2)}},
			toPlacement},
		{"no placement test after one activity",
			courseProgress{placementTest: &placement, lessons: []lessonProgress{lesson("a", "design", 1, 2)}},
			toLesson("a")},
		{"no placement test once taken",
			courseProgress{placementTest: &takenPlacement, lessons: []lessonProgress{lesson("a", "design", 0, 2)}},
			toLesson("a")},
		{"last lesson, started, before the exam of a finished topic",
			courseProgress{lastLessonID: "b", lessons: []lessonProgress{lesson("a", "design", 2, 2), lesson("b", "keys", 1, 2)}, exams: []examProgress{exam("design", "design")}},
			toLesson("b")},
		{"exam of a finished topic before a recommended lesson",
			courseProgress{lessons: []lessonProgress{lesson("a", "design", 2, 2), recommended(lesson("b", "keys", 0, 2))}, exams: []examProgress{exam("design", "design")}},
			toExam("design")},
		{"no exam of a topic with an unfinished lesson",
			courseProgress{lessons: []lessonProgress{lesson("a", "design", 2, 2), lesson("b", "design", 0, 2)}, exams: []examProgress{exam("design", "design")}},
			toLesson("b")},
		{"exam of a topic without lessons waits for the lessons",
			courseProgress{lessons: []lessonProgress{lesson("a", "design", 0, 2)}, exams: []examProgress{exam("keys", "keys")}},
			toLesson("a")},
		{"recommended lesson before the last lesson",
			courseProgress{lastLessonID: "a", lessons: []lessonProgress{lesson("a", "design", 0, 2), recommended(lesson("b", "keys", 2, 2)), recommended(lesson("c", "keys", 0, 2))}},
			toLesson("c")},
		{"last lesson while unfinished",
			courseProgress{lastLessonID: "b", lessons: []lessonProgress{lesson("a", "design", 0, 2), lesson("b", "keys", 0, 2)}},
			toLesson("b")},
		{"next unfinished lesson after the last one is finished",
			courseProgress{lastLessonID: "b", lessons: []lessonProgress{lesson("a", "design", 0, 2), lesson("b", "keys", 2, 2)}},
			toLesson("a")},
		{"last lesson that is gone",
			courseProgress{lastLessonID: "gone", lessons: []lessonProgress{lesson("a", "design", 0, 2)}},
			toLesson("a")},
		{"exam of a topic without lessons when the lessons are done",
			courseProgress{lessons: []lessonProgress{lesson("a", "design", 2, 2)}, exams: []examProgress{passed(exam("design", "design")), exam("keys", "keys")}},
			toExam("keys")},
		{"open final exam",
			courseProgress{exams: []examProgress{passed(exam("design", "design")), exam("final", "")}},
			toExam("final")},
		{"profile when the other exams are passed or closed",
			courseProgress{placementTest: &takenPlacement, exams: []examProgress{passed(exam("design", "design")), closed(exam("final", ""))}},
			NextStep{Kind: ProfileStep}},
		{"profile without content",
			courseProgress{},
			NextStep{Kind: ProfileStep}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if got := nextStep(test.progress); got != test.want {
				t.Errorf("nextStep = %+v, want %+v", got, test.want)
			}
		})
	}
}
