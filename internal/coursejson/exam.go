package coursejson

import (
	"fmt"

	"github.com/thirathawat/database-camp/internal/course"
)

type examJSON struct {
	Kind        course.ExamKind `json:"kind"`
	TopicID     string          `json:"topicId"`
	Title       string          `json:"title"`
	Instruction string          `json:"instruction"`
	Badge       badgeJSON       `json:"badge"`
	Questions   []questionJSON  `json:"questions"`
}

type badgeJSON struct {
	Name string `json:"name"`
}

type questionJSON struct {
	ID       string       `json:"id"`
	TopicID  string       `json:"topicId"`
	Story    string       `json:"story"`
	Prompt   string       `json:"prompt"`
	Exercise exerciseJSON `json:"exercise"`
}

func newExamJSON(exam course.Exam) examJSON {
	return examJSON{
		Kind:        exam.Kind,
		TopicID:     exam.TopicID,
		Title:       exam.Title,
		Instruction: exam.Instruction,
		Badge:       badgeJSON(exam.Badge),
		Questions:   convertAll(exam.Questions, newQuestionJSON),
	}
}

func (e examJSON) exam() (course.Exam, error) {
	exam := course.Exam{
		Kind:        e.Kind,
		TopicID:     e.TopicID,
		Title:       e.Title,
		Instruction: e.Instruction,
		Badge:       course.Badge(e.Badge),
		Questions:   make([]course.Question, len(e.Questions)),
	}
	for i, form := range e.Questions {
		question, err := form.question()
		if err != nil {
			return course.Exam{}, fmt.Errorf("questions[%d]: %w", i, err)
		}
		exam.Questions[i] = question
	}
	return exam, nil
}

func newQuestionJSON(question course.Question) questionJSON {
	return questionJSON{
		ID:       question.ID,
		TopicID:  question.TopicID,
		Story:    question.Story,
		Prompt:   question.Prompt,
		Exercise: exerciseJSON{exercise: question.Exercise},
	}
}

func (q questionJSON) question() (course.Question, error) {
	question := course.Question{
		ID:      q.ID,
		TopicID: q.TopicID,
		Story:   q.Story,
		Prompt:  q.Prompt,
	}
	if q.Exercise.exercise == nil {
		return question, nil
	}
	graded, ok := q.Exercise.exercise.(course.GradedExercise)
	if !ok {
		return course.Question{}, fmt.Errorf("exercise of type %T cannot be a question", q.Exercise.exercise)
	}
	question.Exercise = graded
	return question, nil
}
