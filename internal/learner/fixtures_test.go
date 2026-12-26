package learner

import "github.com/thirathawat/database-camp/internal/course"

// hotel is the solution of the diagram activity "draw".
func hotel() course.Diagram {
	return course.Diagram{Tables: []course.Table{{Name: "guest", Columns: []course.Column{{Name: "guest_id", IsPrimaryKey: true}}}}}
}

// guestWithoutKey is a filled diagram with the flaw WrongKey.
func guestWithoutKey() course.Diagram {
	return course.Diagram{Tables: []course.Table{{Name: "guest", Columns: []course.Column{{Name: "guest_id"}}}}}
}

func published[T any](id string, content T) course.Document[T] {
	return course.Document[T]{ID: id, Content: content, Published: true, WasPublished: true, Revision: 2}
}

func topic(id, title string, position int) course.Document[course.Topic] {
	return course.Document[course.Topic]{ID: id, Content: course.Topic{Title: title, Summary: "About " + id, Position: position}, Revision: 1}
}

func choice() course.MultipleChoice {
	return course.MultipleChoice{Options: []course.Option{{ID: "a", Text: "Guest", Correct: true}, {ID: "b", Text: "Room number"}}}
}

// hotelLesson has the activities "choice", "draw" and "review".
func hotelLesson() course.Lesson {
	return course.Lesson{
		TopicID:  "design",
		Title:    "Designing a hotel",
		Text:     "A hotel has guests.",
		VideoURL: "https://example.com/hotel",
		Position: 1,
		Activities: []course.Activity{
			{
				ID:       "choice",
				Title:    "Choice",
				Story:    "A small hotel.",
				Prompt:   "What fits?",
				Points:   10,
				Exercise: choice(),
				Hints: []course.Hint{
					{ID: "choice-1", Text: "Look for a noun.", Cost: 0},
					{ID: "choice-2", Text: "A person.", Cost: 20},
					{ID: "choice-3", Text: "It is a.", Cost: 5},
				},
			},
			{ID: "draw", Title: "Draw", Prompt: "Draw it.", Points: 30, Exercise: course.DiagramDesign{Solution: hotel()}},
			{
				ID:     "review",
				Title:  "Review",
				Prompt: "Find the flaws.",
				Points: 15,
				Exercise: course.PeerReview{
					DiagramActivityID: "draw",
					Samples:           []course.SampleDiagram{{ID: "sample", Diagram: guestWithoutKey()}},
				},
			},
		},
	}
}

func shortLesson(topicID, title string, position int, activityID string) course.Lesson {
	return course.Lesson{
		TopicID:    topicID,
		Title:      title,
		Text:       "Text.",
		Position:   position,
		Activities: []course.Activity{{ID: activityID, Title: "Only", Prompt: "What fits?", Points: 10, Exercise: choice()}},
	}
}

func topicExam(topicID, badge string) course.Exam {
	return course.Exam{
		Kind:        course.TopicExam,
		TopicID:     topicID,
		Title:       badge + " exam",
		Instruction: "Answer all.",
		Badge:       course.Badge{Name: badge},
		Questions:   []course.Question{{ID: "q1", Prompt: "Which one?", Exercise: choice()}, {ID: "q2", Story: "A hotel.", Prompt: "Which one now?", Exercise: choice()}},
	}
}

func finalExam() course.Exam {
	return course.Exam{
		Kind:        course.FinalExam,
		Title:       "Final exam",
		Instruction: "Answer all.",
		Badge:       course.Badge{Name: "Graduate"},
		Questions:   []course.Question{{ID: "q1", Prompt: "Which one?", Exercise: choice()}},
	}
}

func placementTest() course.Exam {
	return course.Exam{
		Kind:        course.PlacementTest,
		Title:       "Where to begin",
		Instruction: "Answer all.",
		Questions: []course.Question{
			{ID: "p1", TopicID: "keys", Prompt: "Which key?", Exercise: choice()},
			{ID: "p2", TopicID: "design", Prompt: "Which one?", Exercise: choice()},
			{ID: "p3", TopicID: "gone", Prompt: "Which one?", Exercise: choice()},
		},
	}
}

// content is a course with the topics "design" and "keys". "design" has the
// lessons "hotel" and "school" and an exam, "keys" has the lesson "table".
type content struct {
	topics  *memoryContent[course.Topic]
	lessons memoryLessons
	exams   *memoryContent[course.Exam]
}

func newContent() content {
	return content{
		topics: newMemoryContent(topic("keys", "Keys", 2), topic("design", "Design", 1)),
		lessons: memoryLessons{newMemoryContent(
			published("table", shortLesson("keys", "Tables", 1, "table-only")),
			published("school", shortLesson("design", "Designing a school", 2, "school-only")),
			published("hotel", hotelLesson()),
		)},
		exams: newMemoryContent(published("final", finalExam()), published("design-exam", topicExam("design", "Designer")), published("placement", placementTest())),
	}
}
