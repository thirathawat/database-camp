package course

import (
	"fmt"
	"maps"
	"slices"
)

// Exam is a set of questions that are answered together.
type Exam struct {
	Kind ExamKind
	// TopicID is set for a topic exam only.
	TopicID     string
	Title       string
	Instruction string
	// Badge is what passing gives. A placement test has none.
	Badge     Badge
	Questions []Question
}

// ExamKind says what an exam is for.
type ExamKind string

// The kinds of exam.
const (
	PlacementTest ExamKind = "PLACEMENT"
	TopicExam     ExamKind = "TOPIC"
	FinalExam     ExamKind = "FINAL"
)

// Badge is the award of an exam.
type Badge struct {
	Name string
}

// Question is one exercise in an exam. The story is optional.
type Question struct {
	ID string
	// TopicID is set in a placement test only.
	TopicID  string
	Story    string
	Prompt   string
	Exercise GradedExercise
}

// ExamResult is how an exam was answered.
type ExamResult struct {
	Questions []QuestionResult
	// Topics is the result of each topic in a placement test.
	Topics []TopicResult
}

// QuestionResult keeps a question as it was when it was answered.
type QuestionResult struct {
	ID        string
	Story     string
	Prompt    string
	IsCorrect bool
}

// TopicResult counts the questions of one topic.
type TopicResult struct {
	TopicID string
	Correct int
	Total   int
}

// UnfitQuestionError is an ErrUnfitAnswer that names the question.
type UnfitQuestionError struct {
	QuestionID string
}

func (e *UnfitQuestionError) Error() string {
	return fmt.Sprintf("question %q: %v", e.QuestionID, ErrUnfitAnswer)
}

// Unwrap returns ErrUnfitAnswer.
func (e *UnfitQuestionError) Unwrap() error { return ErrUnfitAnswer }

const (
	// passPercent is the share of right answers that passes an exam.
	passPercent = 50
	// recommendPercent is the share of right answers below which a topic is
	// recommended.
	recommendPercent = 30
)

// Correct returns the number of right answers.
func (r ExamResult) Correct() int {
	correct := 0
	for _, question := range r.Questions {
		if question.IsCorrect {
			correct++
		}
	}
	return correct
}

// Passed reports whether enough answers are right.
func (r ExamResult) Passed() bool {
	return r.Correct()*100 >= passPercent*len(r.Questions)
}

// IsRecommended reports whether the learner should study the topic.
func (r TopicResult) IsRecommended() bool {
	return r.Correct*100 < recommendPercent*r.Total
}

// Grade grades answers, which are by question ID, for a complete exam. A
// question without an answer is wrong. The error is an *UnfitQuestionError when
// an answer does not fit its question or belongs to none.
func (e Exam) Grade(answers map[string]Answer) (ExamResult, error) {
	var result ExamResult
	unknown := newTextSet(slices.Collect(maps.Keys(answers))...)
	for _, question := range e.Questions {
		delete(unknown, question.ID)
		isCorrect := false
		if answer, ok := answers[question.ID]; ok {
			var err error
			if isCorrect, err = question.Exercise.Grade(answer); err != nil {
				return ExamResult{}, &UnfitQuestionError{QuestionID: question.ID}
			}
		}
		result.Questions = append(result.Questions, QuestionResult{
			ID:        question.ID,
			Story:     question.Story,
			Prompt:    question.Prompt,
			IsCorrect: isCorrect,
		})
		if question.TopicID != "" {
			result.countTopic(question.TopicID, isCorrect)
		}
	}
	if len(unknown) > 0 {
		return ExamResult{}, &UnfitQuestionError{QuestionID: unknown.sorted()[0]}
	}
	return result, nil
}

// countTopic adds one answer to the result of a topic.
func (r *ExamResult) countTopic(topicID string, isCorrect bool) {
	i := slices.IndexFunc(r.Topics, func(topic TopicResult) bool { return topic.TopicID == topicID })
	if i < 0 {
		i = len(r.Topics)
		r.Topics = append(r.Topics, TopicResult{TopicID: topicID})
	}
	r.Topics[i].Total++
	if isCorrect {
		r.Topics[i].Correct++
	}
}

// refersTo reports whether the exam or one of its questions belongs to a topic.
func (e Exam) refersTo(topicID string) bool {
	return e.TopicID == topicID ||
		slices.ContainsFunc(e.Questions, func(question Question) bool { return question.TopicID == topicID })
}

// draftProblems lists what no exam may have, not even a draft: questions
// without an ID or with a repeated one.
func (e Exam) draftProblems() []Problem {
	var list problemList
	ids := textSet{}
	for i, question := range e.Questions {
		list.requireUnique(ids, question.ID, "questions[%d].id", i)
	}
	return list.problems
}

// problems lists what keeps the exam from being published.
func (e Exam) problems(topicIDs textSet) []Problem {
	list := problemList{problems: e.draftProblems()}
	e.addKindProblems(&list, topicIDs)
	list.requirePresent(e.Title, "title")
	list.requirePresent(e.Instruction, "instruction")
	if len(e.Questions) == 0 {
		list.add(TooFew, "questions")
	}
	for i, question := range e.Questions {
		path := fmt.Sprintf("questions[%d]", i)
		if e.Kind == PlacementTest {
			list.requireKnown(topicIDs.has(question.TopicID), question.TopicID, "%s.topicId", path)
		} else {
			list.requireUnused(question.TopicID, "%s.topicId", path)
		}
		list.requirePresent(question.Prompt, "%s.prompt", path)
		if question.Exercise == nil {
			list.add(Missing, "%s.exercise", path)
		} else {
			list.addAll(question.Exercise.Problems(), path+".exercise")
		}
	}
	return list.problems
}

// addKindProblems checks the parts that only some kinds of exam have.
func (e Exam) addKindProblems(list *problemList, topicIDs textSet) {
	switch e.Kind {
	case PlacementTest:
		list.requireUnused(e.TopicID, "topicId")
		list.requireUnused(e.Badge.Name, "badge.name")
	case TopicExam:
		list.requireKnown(topicIDs.has(e.TopicID), e.TopicID, "topicId")
		list.requirePresent(e.Badge.Name, "badge.name")
	case FinalExam:
		list.requireUnused(e.TopicID, "topicId")
		list.requirePresent(e.Badge.Name, "badge.name")
	default:
		list.requireKnown(false, string(e.Kind), "kind")
	}
}

// replacementProblems lists what keeps the exam from replacing saved. Learners can
// have a badge of an exam that was published once, so it keeps its kind, its
// topic and a badge.
func (e Exam) replacementProblems(saved Document[Exam], topicIDs textSet) []Problem {
	if !saved.WasPublished {
		return e.draftProblems()
	}
	var list problemList
	former := saved.Content
	if e.Kind != former.Kind {
		list.add(Locked, "kind")
	}
	if former.Kind == TopicExam && e.TopicID != former.TopicID && topicIDs.has(former.TopicID) {
		list.add(Locked, "topicId")
	}
	if saved.Published {
		return append(list.problems, e.problems(topicIDs)...)
	}
	if former.Kind != TopicExam {
		list.requireUnused(e.TopicID, "topicId")
	}
	if former.Kind != PlacementTest {
		list.requirePresent(e.Badge.Name, "badge.name")
	}
	return append(list.problems, e.draftProblems()...)
}
