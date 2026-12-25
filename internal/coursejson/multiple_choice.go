package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type multipleChoiceJSON struct {
	Kind    string       `json:"kind"`
	Options []optionJSON `json:"options"`
}

type optionJSON struct {
	ID      string `json:"id"`
	Text    string `json:"text"`
	Correct bool   `json:"isCorrect"`
}

func newMultipleChoiceJSON(exercise course.MultipleChoice) multipleChoiceJSON {
	return multipleChoiceJSON{
		Kind:    MultipleChoiceKind,
		Options: convertAll(exercise.Options, func(option course.Option) optionJSON { return optionJSON(option) }),
	}
}

func (m multipleChoiceJSON) exercise() course.Exercise {
	return course.MultipleChoice{
		Options: convertAll(m.Options, func(option optionJSON) course.Option { return course.Option(option) }),
	}
}
